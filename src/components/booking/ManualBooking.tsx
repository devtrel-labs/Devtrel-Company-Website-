"use client";
import { useEffect, useMemo, useState } from "react";
import type { CallRequest } from "@/components/dialogs/ProjectBrief";
import { site } from "@/content/site";
import { consultationSlots, dayKey } from "@/lib/slots";

const { consultation, studio } = site;

function useVisitor() {
  // Time zones and the current time differ between the server and the browser,
  // so the picker renders only after mount.
  const [visitor, setVisitor] = useState<{ now: number; zone: string } | null>(null);
  useEffect(() => {
    setVisitor({ now: Date.now(), zone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }, []);
  return visitor;
}

/** The request-a-time picker, used when Cal.com is not configured or cannot load. */
export default function ManualBooking({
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
