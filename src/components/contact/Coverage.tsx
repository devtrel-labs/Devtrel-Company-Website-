"use client";
import { useEffect, useState } from "react";
import { site, type Region } from "@/content/site";
import { dayShift, localHour, overlapHours, workingDays } from "@/lib/slots";

const { studio, regions } = site;
const groups = [
  { id: "us", title: "United States" },
  { id: "world", title: "International" },
] as const;

/** A zone's name as US visitors know it, e.g. "Central Time" and "CT". */
function zoneName(timeZone: string, style: "longGeneric" | "shortGeneric" | "short") {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: style })
      .formatToParts(Date.now())
      .find((p) => p.type === "timeZoneName");
    if (part) return part.value;
  } catch {}
  return timeZone.replace(/_/g, " ");
}
/** "CT" in the US; outside it, where generic names are long ("Sydney Time"), "GMT+11". */
function zoneAbbr(timeZone: string) {
  const generic = zoneName(timeZone, "shortGeneric");
  return generic.length <= 4 ? generic : zoneName(timeZone, "short").replace(/^GMT[+-]0$/, "GMT");
}
const studioName = zoneName(studio.timeZone, "longGeneric");
const studioShort = zoneAbbr(studio.timeZone);
const homeCity = regions.find((r) => r.home)?.city;
/** IANA zones used in the United States. */
const usZone =
  /^(America\/(New_York|Detroit|Indiana\/\w+|Kentucky\/\w+|Chicago|Menominee|North_Dakota\/\w+|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Nome|Yakutat|Metlakatla|Adak)|Pacific\/Honolulu)$/;

/** 12-hour clock, the format US visitors expect: "9:00 AM". */
function clock(time: number, timeZone: string) {
  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(
    time,
  );
}
const hour = (h: number) => (h % 12 || 12) + (h < 12 ? " AM" : " PM");
const studioHours = `${hour(studio.start)}–${hour(studio.end)} ${studioShort}`;

function fit(hours: number) {
  if (hours >= 6) return { label: "Full overlap", level: "full" };
  if (hours >= 3) return { label: "Partial overlap", level: "partial" };
  return { label: "Early or late meetings", level: "edge" };
}

/** The call window on a 24-hour local day, split in two when it runs past midnight. */
function segments(open: number, close: number, timeZone: string) {
  const start = localHour(open, timeZone);
  const end = start + (close - open) / 36e5;
  const pct = (h: number) => (h / 24) * 100;
  return end <= 24
    ? [[pct(start), pct(end - start)]]
    : [
        [pct(start), pct(24 - start)],
        [0, pct(end - 24)],
      ];
}

type Window = { open: number; close: number; now: number; zone: string };

export default function Coverage() {
  const [state, setState] = useState<Window | null>(null);

  // Read the visitor's zone and the next call window after mount, then keep the status current.
  useEffect(() => {
    const update = () => {
      const now = Date.now();
      const day =
        workingDays(studio, now, 2).find((d) => d.close > now) ?? workingDays(studio, now, 1)[0];
      setState({ ...day, now, zone: Intl.DateTimeFormat().resolvedOptions().timeZone });
    };
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, []);

  const open = state ? state.open <= state.now && state.now < state.close : false;
  const mine = (r: Region) => state?.zone === r.timeZone;
  const listed = state && regions.some((r) => r.timeZone === state.zone);
  // A US visitor outside the listed zones (Phoenix, Anchorage, Honolulu…) gets their own row.
  // Elsewhere, only the listed regions are shown.
  const visitor: Region | null =
    state && !listed && usZone.test(state.zone)
      ? {
          name: "Your time zone",
          city: state.zone.split("/").pop()!.replace(/_/g, " "),
          timeZone: state.zone,
          group: "us",
        }
      : null;

  return (
    <section className="ct-hours" id="hours" aria-labelledby="hours-title">
      <div className="ct-hours-head">
        <p className="dt-label">Time zone coverage</p>
        <h2 id="hours-title">Meetings in your working day.</h2>
        <p className="dt-copy">
          Our team works from {homeCity ?? "the US"} on {studioName}. We take meetings{" "}
          {studio.days.length === 5 ? "Monday to Friday" : "on working days"}, {studioHours}, which
          covers the working day from New York to Los Angeles.
        </p>
        <div className="ct-hq" aria-live="polite">
          <span className="ct-hq-label">Based in {homeCity ?? studioName}</span>
          <p className="ct-hq-time">
            {state ? clock(state.now, studio.timeZone) : "–"} <small>{studioShort}</small>
          </p>
          <p className="ct-hq-status" data-open={state ? open : undefined}>
            <i aria-hidden="true" />
            {!state
              ? "Checking meeting hours…"
              : open
                ? `Taking meetings until ${clock(state.close, studio.timeZone)} ${studioShort}`
                : `Next meetings ${new Intl.DateTimeFormat("en-US", {
                    timeZone: studio.timeZone,
                    weekday: "long",
                  }).format(state.open)} at ${clock(state.open, studio.timeZone)} ${studioShort}`}
          </p>
          {state && state.zone !== studio.timeZone && (
            <p className="ct-hq-local">
              That’s {clock(state.open, state.zone)}–{clock(state.close, state.zone)} where you
              are.
            </p>
          )}
        </div>
      </div>
      <div className="ct-table" role="region" aria-label="Meeting hours by region" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Region</th>
              <th scope="col">Local meeting hours</th>
              <th scope="col" className="ct-day-col">
                <span className="sr-only">Meeting window in the local day</span>
                <span className="ct-ticks" aria-hidden="true">
                  <span>12a</span>
                  <span>6a</span>
                  <span>12p</span>
                  <span>6p</span>
                  <span>12a</span>
                </span>
              </th>
            </tr>
          </thead>
          {groups.map((g) => {
            const rows = [
              ...regions.filter((r) => r.group === g.id),
              ...(visitor?.group === g.id ? [visitor] : []),
            ];
            return (
              <tbody key={g.id}>
                <tr className="ct-group">
                  <th scope="rowgroup" colSpan={3}>
                    {g.title}
                  </th>
                </tr>
                {rows.map((r) => {
                  const f = state ? fit(overlapHours(state.open, state.close, r.timeZone)) : null;
                  const shift = state ? dayShift(state.open, studio.timeZone, r.timeZone) : 0;
                  const classes = [r.home && "ct-home", mine(r) && "ct-mine"].filter(Boolean);
                  return (
                    <tr key={r.timeZone} className={classes.join(" ") || undefined}>
                      <th scope="row">
                        <span className="ct-region">
                          {r.name}
                          {r.home && <em className="ct-tag">Our team</em>}
                          {mine(r) && <em className="ct-tag ct-tag-you">You</em>}
                        </span>
                        <small>
                          {r.city}
                          {/* Browsers name some zones differently from the server: after mount only. */}
                          {state && " · " + zoneAbbr(r.timeZone)}
                        </small>
                      </th>
                      <td>
                        {state ? (
                          <>
                            <span className="ct-range">
                              {clock(state.open, r.timeZone)}–{clock(state.close, r.timeZone)}
                              {shift !== 0 && (
                                <small>{shift > 0 ? " next day" : " previous day"}</small>
                              )}
                            </span>
                            {f && (
                              <span className="ct-fit" data-level={f.level}>
                                {f.label}
                              </span>
                            )}
                          </>
                        ) : (
                          "…"
                        )}
                      </td>
                      <td className="ct-day-col" aria-hidden="true">
                        <span className="ct-day">
                          {state &&
                            segments(state.open, state.close, r.timeZone).map(([left, width]) => (
                              <b key={left} style={{ left: left + "%", width: width + "%" }} />
                            ))}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            );
          })}
        </table>
        <p className="ct-legend">
          <span>
            <i className="ct-legend-call" aria-hidden="true" /> Our meeting hours
          </span>
          <span>
            <i className="ct-legend-day" aria-hidden="true" /> Typical working day (8 AM–7 PM)
          </span>
        </p>
      </div>
    </section>
  );
}
