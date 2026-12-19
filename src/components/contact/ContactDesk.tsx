"use client";
import { useEffect, useMemo, useState } from "react";
import ProjectBrief, { type CallRequest } from "@/components/dialogs/ProjectBrief";
import CalBooking from "@/components/contact/CalBooking";
import { calcom } from "@/content/booking";
import type { BriefDraft } from "@/content/brief";
import { site } from "@/content/site";
import { consultationSlots, dayKey } from "@/lib/slots";

const { consultation, studio, replyWithin } = site;

function useVisitor() {
  // Time zones and the current time differ between the server and the browser,
  // so the picker renders only after mount.
  const [visitor, setVisitor] = useState<{ now: number; zone: string } | null>(null);
  useEffect(() => {
    setVisitor({ now: Date.now(), zone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }, []);
  return visitor;
}

function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function ContactDesk() {
  const [call, setCall] = useState<CallRequest | null>(null);
  const [draft, setDraft] = useState<BriefDraft | null>(null);
  const [refill, setRefill] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const live = Boolean(calcom.username) && !unavailable;

  function continueToBrief() {
    scrollTo("brief");
    document.querySelector<HTMLInputElement>('#brief input[name="name"]')?.focus({
      preventScroll: true,
    });
  }

  return (
    <>
      <section
        className={"ct-book" + (live ? " ct-book-live" : "")}
        id="book"
        aria-labelledby="book-title"
      >
        <div className="ct-book-head">
          <p className="dt-label">Book a free consultation</p>
          <h2 id="book-title">
            {live
              ? "Pick a time that suits you."
              : `A ${consultation.minutes}-minute call${consultation.free ? ", free" : ""}.`}
          </h2>
          <p className="dt-copy">
            {live
              ? "Choose a meeting type, then a date and time. Times appear in your own time zone, and your calendar invite includes the video call link."
              : `Pick a time that suits you, then add a few details about your project. We confirm the call by email within ${replyWithin}.`}
          </p>
          {unavailable && (
            <p className="ct-cal-down" role="alert">
              Online booking isn’t available right now. Request a time here and we’ll confirm it by
              email.
            </p>
          )}
          {!calcom.username && consultation.calendarUrl && (
            <a
              className="dt-underline"
              href={consultation.calendarUrl}
              target="_blank"
              rel="noopener"
            >
              Open the live calendar
            </a>
          )}
        </div>
        {live ? (
          <CalBooking draft={draft} refill={refill} onUnavailable={() => setUnavailable(true)} />
        ) : (
          <ManualBooking call={call} setCall={setCall} onContinue={continueToBrief} />
        )}
      </section>
      <section className="dt-contact" id="brief">
        <div>
          <p className="dt-label">Send a project brief</p>
          <h2>Tell us what you need.</h2>
          <p className="dt-copy">
            What takes your team too long? Where do customers need help? Share an example without
            private details. A budget range and timeline help us suggest the right first step.
          </p>
          <h3>What happens next?</h3>
          <p className="dt-copy">
            We read every brief and reply by email within {replyWithin}.{" "}
            {live
              ? "Want to talk it through? After sending, you can book a call with these details filled in."
              : "If you asked for a call, we confirm the time or suggest the closest alternative."}{" "}
            Sending this form carries no commitment.
          </p>
        </div>
        <div className="dt-form">
          <ProjectBrief
            standalone
            call={live ? null : call}
            onClearCall={() => setCall(null)}
            onDraft={setDraft}
            onSent={(brief) => {
              setCall(null);
              setDraft(brief);
            }}
            afterSent={
              live ? (
                <button
                  className="primary"
                  type="button"
                  onClick={() => {
                    setRefill((n) => n + 1);
                    scrollTo("book");
                  }}
                >
                  Book a call about this brief
                </button>
              ) : null
            }
          />
        </div>
      </section>
    </>
  );
}

/** The request-a-time picker, used when Cal.com is not configured or cannot load. */
function ManualBooking({
  call,
  setCall,
  onContinue,
}: {
  call: CallRequest | null;
  setCall: (call: CallRequest) => void;
  onContinue: () => void;
}) {
  const visitor = useVisitor();
  const [day, setDay] = useState("");

  const days = useMemo(() => {
    if (!visitor) return [];
    const groups = new Map<string, number[]>();
    for (const t of consultationSlots(studio, consultation.minutes, visitor.now)) {
      const key = dayKey(t, visitor.zone);
      groups.set(key, [...(groups.get(key) ?? []), t]);
    }
    const label = new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    return [...groups].map(([key, times]) => ({ key, label: label.format(times[0]), times }));
  }, [visitor]);

  const active = days.find((d) => d.key === day) ?? days[0];
  const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
  const full = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });

  return (
    <div className="ct-picker">
      {!visitor ? (
        <p className="ct-wait" role="status">
          Loading available times…
          <noscript>
            {" "}
            Times need JavaScript. Send a brief below and mention when suits you.
          </noscript>
        </p>
      ) : (
        <>
          <p className="ct-zone">
            Times shown in your time zone: <strong>{visitor.zone.replace(/_/g, " ")}</strong>
          </p>
          <fieldset>
            <legend>Day</legend>
            <div className="choices ct-days">
              {days.map((d) => (
                <label key={d.key}>
                  <input
                    type="radio"
                    name="call-day"
                    value={d.key}
                    checked={active?.key === d.key}
                    onChange={() => setDay(d.key)}
                  />
                  <span>{d.label}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {active && (
            <fieldset>
              <legend>Time</legend>
              <div className="choices ct-times">
                {active.times.map((t) => {
                  const at = new Date(t).toISOString();
                  return (
                    <label key={t}>
                      <input
                        type="radio"
                        name="call-time"
                        value={at}
                        checked={call?.at === at}
                        onChange={() => setCall({ at, label: full.format(t) })}
                      />
                      <span>{clock.format(t)}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          )}
          <div className="ct-chosen" aria-live="polite">
            {call ? (
              <>
                <p>
                  <small>Your request</small>
                  <strong>{call.label}</strong>
                </p>
                <button className="primary" type="button" onClick={onContinue}>
                  Continue to your details
                </button>
              </>
            ) : (
              <p className="ct-hint">Choose a time to continue.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
