"use client";
import { useEffect, useRef, useState, type RefObject } from "react";
import { calcom, manageLinks, meetingTypes } from "@/content/booking";
import { budgets, label, serviceOptions, timelines, type BriefDraft } from "@/content/brief";
import { calFailed, calNamespace, failedEvent, type CalEvent } from "@/lib/cal-embed";

type Result = {
  kind: "booked" | "rescheduled" | "cancelled";
  uid: string;
  title: string;
  start: number;
  end: number;
  status: string;
  video: string;
};

const actions = [
  "linkReady",
  "linkFailed",
  "bookingSuccessfulV2",
  "rescheduleBookingSuccessfulV2",
  "bookingCancelled",
] as const;
type Listener = (type: (typeof actions)[number], data: Record<string, unknown>) => void;
const listeners = new Set<Listener>();
let registered = false;

/** Accept a booking only when Cal.com reports a real booking id and valid times. */
function booking(data: Record<string, unknown>, kind: Result["kind"]): Result | null {
  const uid = typeof data.uid === "string" ? data.uid : "";
  const start = Date.parse(String(data.startTime ?? ""));
  const end = Date.parse(String(data.endTime ?? ""));
  if (!uid || uid.length > 200 || !Number.isFinite(start) || !Number.isFinite(end)) return null;
  let video = "";
  try {
    const url = new URL(String(data.videoCallUrl ?? ""));
    if (url.protocol === "https:") video = url.href;
  } catch {}
  return {
    kind,
    uid,
    title: typeof data.title === "string" ? data.title : "",
    start,
    end,
    status: String(data.status ?? "").toUpperCase(),
    video,
  };
}

/** Booking question answers for Cal.com, from a sent brief or a service chosen elsewhere. */
function prefill(draft: Partial<BriefDraft> | null) {
  const config: Record<string, string> = { layout: "month_view", "metadata[source]": "website" };
  if (!draft) return config;
  const service = serviceOptions.find((o) => draft.services?.includes(o.id));
  const values: Record<string, string> = {
    name: draft.name ?? "",
    email: draft.email ?? "",
    notes: draft.project ?? "",
    [calcom.fields.company]: draft.company ?? "",
    [calcom.fields.service]: service?.name ?? "",
    [calcom.fields.budget]: label(budgets, draft.budget ?? ""),
    [calcom.fields.timeline]: label(timelines, draft.timeline ?? ""),
  };
  for (const [key, value] of Object.entries(values)) if (value.trim()) config[key] = value.trim();
  return config;
}

const zoneName = (zone: string) => zone.replace(/_/g, " ");

/** The live Cal.com booker for one meeting type, with its confirmation panel. */
export default function CalBooking({
  type,
  details,
  onUnavailable,
  onBooked,
}: {
  /** The chosen meeting type slug. Changing it reloads the booker. */
  type: string;
  /** Answers to prefill, read once each time the booker loads. */
  details: Partial<BriefDraft> | null;
  onUnavailable: () => void;
  onBooked?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"waiting" | "loading" | "ready">("waiting");
  const [slow, setSlow] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [zone, setZone] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const latest = useRef({ details, onUnavailable, onBooked });
  latest.current = { details, onUnavailable, onBooked };
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const active = meetingTypes.find((m) => m.slug === type) ?? meetingTypes[0];

  // The visitor's time zone differs from the server's, so it is read after mount.
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  // Load the booker when the section approaches the viewport.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Booking events from the embed.
  useEffect(() => {
    const listener: Listener = (event, data) => {
      if (event === "linkReady") setPhase("ready");
      else if (event === "linkFailed") latest.current.onUnavailable();
      else if (event === "bookingSuccessfulV2" || event === "rescheduleBookingSuccessfulV2") {
        const next = booking(data, event === "bookingSuccessfulV2" ? "booked" : "rescheduled");
        if (next) {
          setResult(next);
          latest.current.onBooked?.();
        }
      } else if (event === "bookingCancelled") {
        const cancelled = (data.booking ?? {}) as Record<string, unknown>;
        setResult((current) => {
          const uid = typeof cancelled.uid === "string" ? cancelled.uid : current?.uid;
          if (!uid || (current && current.uid !== uid)) return current;
          const base = current ?? booking({ ...cancelled, uid }, "cancelled");
          return base ? { ...base, kind: "cancelled", status: "CANCELLED" } : current;
        });
      }
    };
    listeners.add(listener);
    const failed = () => latest.current.onUnavailable();
    window.addEventListener(failedEvent, failed);
    return () => {
      listeners.delete(listener);
      window.removeEventListener(failedEvent, failed);
    };
  }, []);

  useEffect(() => {
    if (result) panel.current?.focus();
  }, [result]);

  // Render (or re-render) the inline booker for the chosen meeting type.
  useEffect(() => {
    const el = host.current;
    if (!visible || !el) return;
    setResult(null);
    setSlow(false);
    if (calFailed(calcom.embedScript)) {
      latest.current.onUnavailable();
      return;
    }
    setPhase("loading");
    const cal = calNamespace(calcom.embedScript, calcom.namespace, calcom.origin);
    if (!registered) {
      registered = true;
      for (const action of actions) {
        cal("on", {
          action,
          callback: (e: CalEvent) => {
            const { namespace, data } = e.detail;
            if (namespace && namespace !== calcom.namespace) return;
            for (const l of listeners) l(action, data ?? {});
          },
        });
      }
      cal("ui", {
        theme: "light",
        hideEventTypeDetails: false,
        cssVarsPerTheme: { light: calcom.brand },
      });
    }
    cal("inline", {
      elementOrSelector: el,
      calLink: active.calLink,
      config: prefill(latest.current.details),
    });
    // Offer the Cal.com page itself if the calendar is slow, then fall back if it never loads.
    const hint = setTimeout(() => {
      if (phaseRef.current === "loading") setSlow(true);
    }, calcom.slowAfterMs);
    const timer = setTimeout(() => {
      if (phaseRef.current === "loading") latest.current.onUnavailable();
    }, calcom.loadTimeoutMs);
    return () => {
      clearTimeout(hint);
      clearTimeout(timer);
    };
  }, [visible, active.calLink]);

  return (
    <>
      <div className="ct-cal-types">
        <p className="ct-type-purpose" aria-live="polite">
          <strong>
            {active.name} · {active.minutes} minutes{active.free ? " · Free" : ""} · Google Meet
          </strong>
          {active.purpose}
        </p>
        <p className="ct-cal-meta">
          {zone && (
            <span>
              Times are shown in your time zone, <b>{zoneName(zone)}</b>. You can change it in the
              calendar.
            </span>
          )}
          <a className="dt-underline" href="#booking">
            Change the meeting type
          </a>
        </p>
      </div>
      <div className="ct-cal-stage" ref={stage}>
        {result && <Confirmation result={result} zone={zone} panel={panel} />}
        {phase !== "ready" && !result && (
          <div className="ct-cal-wait" role="status">
            <p>Loading available times…</p>
            {slow && (
              <p className="ct-cal-slow">
                Taking a while?{" "}
                <a href={active.url} target="_blank" rel="noopener">
                  Open the {active.name} calendar on Cal.com
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            )}
          </div>
        )}
        <div
          key={active.slug}
          ref={host}
          className="ct-cal-frame"
          data-phase={phase}
          aria-label={"Booking calendar for " + active.name}
        />
        <noscript>
          <p className="ct-cal-wait">
            Online booking needs JavaScript.{" "}
            <a href={active.url}>Book the {active.name} on Cal.com</a> or send a project brief
            from the Contact page.
          </p>
        </noscript>
      </div>
    </>
  );
}

function Confirmation({
  result,
  zone,
  panel,
}: {
  result: Result;
  zone: string;
  panel: RefObject<HTMLDivElement | null>;
}) {
  const day = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const confirmed = result.status === "ACCEPTED";
  const heading =
    result.kind === "cancelled"
      ? "Your booking is cancelled."
      : result.kind === "rescheduled"
        ? "Your meeting has moved."
        : confirmed
          ? "You’re booked in."
          : "Booking requested.";
  const links = manageLinks(result.uid);
  const meet = result.video.startsWith("https://meet.google.com/");

  return (
    <div className="ct-cal-result" ref={panel} tabIndex={-1} role="status" data-kind={result.kind}>
      <p className="dt-label">{result.title || "Consultation"}</p>
      <h3>{heading}</h3>
      <dl>
        <div>
          <dt>When</dt>
          <dd>
            {day.format(result.start)}, {clock.format(result.start)}–{clock.format(result.end)}
          </dd>
        </div>
        <div>
          <dt>Time zone</dt>
          <dd>{zoneName(zone || Intl.DateTimeFormat().resolvedOptions().timeZone)}</dd>
        </div>
        {result.kind !== "cancelled" && (
          <div>
            <dt>Video meeting</dt>
            <dd>
              {result.video ? (
                <a href={result.video} target="_blank" rel="noopener">
                  {meet ? "Join Google Meet" : "Join the video meeting"}
                </a>
              ) : (
                "The meeting link is in your confirmation email and calendar invite."
              )}
            </dd>
          </div>
        )}
      </dl>
      <p className="ct-cal-note">
        {result.kind === "cancelled"
          ? "You’ll receive a cancellation email from Cal.com."
          : confirmed || result.kind === "rescheduled"
            ? "Cal.com has emailed your confirmation and calendar invite."
            : "We’ll confirm this time shortly. Cal.com emails you as soon as it’s confirmed."}
      </p>
      {result.kind !== "cancelled" && (
        <p className="ct-cal-actions">
          <a href={links.reschedule} target="_blank" rel="noopener">
            Reschedule
          </a>
          <a href={links.cancel} target="_blank" rel="noopener">
            Cancel booking
          </a>
        </p>
      )}
    </div>
  );
}
