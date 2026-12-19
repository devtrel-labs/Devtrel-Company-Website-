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

function prefill(draft: BriefDraft | null) {
  const config: Record<string, string> = { layout: "month_view", "metadata[source]": "website" };
  if (!draft) return config;
  const service = serviceOptions.find((o) => draft.services.includes(o.id));
  const values: Record<string, string> = {
    name: draft.name,
    email: draft.email,
    notes: draft.project,
    [calcom.fields.company]: draft.company,
    [calcom.fields.service]: service?.name ?? "",
    [calcom.fields.budget]: label(budgets, draft.budget),
    [calcom.fields.timeline]: label(timelines, draft.timeline),
  };
  for (const [key, value] of Object.entries(values)) if (value.trim()) config[key] = value.trim();
  return config;
}

const snapshot = (draft: BriefDraft | null) =>
  draft && draft.name && draft.email ? JSON.stringify(draft) : "";

export default function CalBooking({
  draft,
  refill,
  onUnavailable,
}: {
  draft: BriefDraft | null;
  /** Increase to reload the booker with the latest brief details. */
  refill: number;
  onUnavailable: () => void;
}) {
  const initial = meetingTypes.some((m) => m.slug === calcom.defaultType)
    ? calcom.defaultType
    : meetingTypes[0].slug;
  const [type, setType] = useState(initial);
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"waiting" | "loading" | "ready">("waiting");
  const [result, setResult] = useState<Result | null>(null);
  const [mount, setMount] = useState(0);
  const [prefilled, setPrefilled] = useState("");
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const latest = useRef({ draft, onUnavailable });
  latest.current = { draft, onUnavailable };
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const active = meetingTypes.find((m) => m.slug === type)!;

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

  useEffect(() => {
    if (refill) setMount((m) => m + 1);
  }, [refill]);

  // Booking events from the embed.
  useEffect(() => {
    const listener: Listener = (event, data) => {
      if (event === "linkReady") setPhase("ready");
      else if (event === "linkFailed") latest.current.onUnavailable();
      else if (event === "bookingSuccessfulV2") {
        const next = booking(data, "booked");
        if (next) setResult(next);
      } else if (event === "rescheduleBookingSuccessfulV2") {
        const next = booking(data, "rescheduled");
        if (next) setResult(next);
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
        cssVarsPerTheme: { light: { "cal-brand": "#10100f", "cal-brand-text": "#ffca0a" } },
      });
    }
    const { draft: current } = latest.current;
    setPrefilled(snapshot(current));
    cal("inline", {
      elementOrSelector: el,
      calLink: calcom.username + "/" + type,
      config: prefill(current),
    });
    const timer = setTimeout(() => {
      if (phaseRef.current === "loading") latest.current.onUnavailable();
    }, calcom.loadTimeoutMs);
    return () => clearTimeout(timer);
  }, [visible, type, mount]);

  const canRefill = !result && snapshot(draft) !== "" && snapshot(draft) !== prefilled;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <>
      <div className="ct-cal-types">
        <fieldset>
          <legend>Meeting type</legend>
          <div className="choices ct-types">
            {meetingTypes.map((m) => (
              <label key={m.slug}>
                <input
                  type="radio"
                  name="meeting-type"
                  value={m.slug}
                  checked={type === m.slug}
                  onChange={() => {
                    setResult(null);
                    setType(m.slug);
                  }}
                />
                <span>{m.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="ct-type-purpose" aria-live="polite">
          <strong>
            {active.minutes} minutes{active.free ? " · Free" : ""}
          </strong>
          {active.purpose}
        </p>
        {canRefill && (
          <button type="button" className="under" onClick={() => setMount((m) => m + 1)}>
            Fill in my details from the brief
          </button>
        )}
      </div>
      <div className="ct-cal-stage" ref={stage}>
        {result && <Confirmation result={result} zone={zone} panel={panel} />}
        {phase !== "ready" && !result && (
          <p className="ct-cal-wait" role="status">
            Loading available times…
          </p>
        )}
        <div
          key={type + ":" + mount}
          ref={host}
          className="ct-cal-frame"
          data-phase={phase}
          aria-label={"Booking calendar for " + active.name}
        />
        <noscript>
          <p className="ct-cal-wait">
            Online booking needs JavaScript. Send a project brief below and we’ll suggest a time.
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
        ? "Your call has moved."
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
          <dd>{zone.replace(/_/g, " ")}</dd>
        </div>
        {result.kind !== "cancelled" && (
          <div>
            <dt>Video call</dt>
            <dd>
              {result.video ? (
                <a href={result.video} target="_blank" rel="noopener">
                  {meet ? "Join Google Meet" : "Join the video call"}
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
