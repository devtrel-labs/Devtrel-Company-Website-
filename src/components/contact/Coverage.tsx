"use client";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { dayShift, overlapHours, workingDays } from "@/lib/slots";

const { studio, regions } = site;

function range(open: number, close: number, timeZone: string) {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit" });
  const shift = dayShift(open, studio.timeZone, timeZone);
  return f.format(open) + "–" + f.format(close) + (shift ? ` (${shift > 0 ? "+" : "−"}1 day)` : "");
}

function fit(hours: number) {
  if (hours >= 6) return "Full overlap";
  if (hours >= 3) return "Partial overlap";
  return "Early or late calls";
}

export default function Coverage() {
  const [state, setState] = useState<{ open: number; close: number; zone: string } | null>(null);
  useEffect(() => {
    const [day] = workingDays(studio, Date.now(), 1);
    setState({ ...day, zone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  }, []);

  const rows = [
    ...(state && !regions.some((r) => r.timeZone === state.zone)
      ? [{ name: "Your time zone", city: state.zone.replace(/_/g, " "), timeZone: state.zone }]
      : []),
    ...regions,
  ];

  return (
    <section className="ct-hours" id="hours" aria-labelledby="hours-title">
      <div className="ct-hours-head">
        <p className="dt-label">Time zone coverage</p>
        <h2 id="hours-title">Calls in your working day.</h2>
        <p className="dt-copy">
          We take consultation calls {studio.start}:00–{studio.end}:00{" "}
          {studio.timeZone === "UTC" ? "UTC" : `${studio.timeZone.replace(/_/g, " ")} time`}, on
          working days. Here’s how that looks around the world.
        </p>
      </div>
      <div
        className="ct-table"
        role="region"
        aria-label="Consultation hours by region"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">Region</th>
              <th scope="col">Local call hours</th>
              <th scope="col">Fit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const hours = state ? overlapHours(state.open, state.close, r.timeZone) : 0;
              const mine = state?.zone === r.timeZone;
              return (
                <tr key={r.timeZone} className={mine ? "ct-mine" : undefined}>
                  <th scope="row">
                    {r.name}
                    <small>
                      {r.city}
                      {mine && " · You"}
                    </small>
                  </th>
                  <td>{state ? range(state.open, state.close, r.timeZone) : "…"}</td>
                  <td>{state ? fit(hours) : ""}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
