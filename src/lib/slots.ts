// Consultation times, computed from the studio hours in src/content/site.ts.
// Everything works in UTC instants and uses Intl for time zone conversion, so the
// browser shows each slot in the visitor's own time zone.

export type Studio = {
  timeZone: string;
  days: readonly number[];
  start: number;
  end: number;
};

const parts = new Map<string, Intl.DateTimeFormat>();
function wall(time: number, timeZone: string) {
  let format = parts.get(timeZone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hourCycle: "h23",
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
    });
    parts.set(timeZone, format);
  }
  const get = Object.fromEntries(
    format
      .formatToParts(time)
      .filter((p) => p.type !== "literal")
      .map((p) => [p.type, Number(p.value)]),
  );
  return {
    y: get.year,
    m: get.month,
    d: get.day,
    h: get.hour % 24,
    min: get.minute,
    s: get.second,
  };
}

/** Milliseconds to add to a UTC instant to get the wall clock time in `timeZone`. */
export function offset(time: number, timeZone: string) {
  const t = Math.floor(time / 1000) * 1000;
  const w = wall(t, timeZone);
  return Date.UTC(w.y, w.m - 1, w.d, w.h, w.min, w.s) - t;
}

/** The UTC instant of a wall clock time in `timeZone`. */
export function instant(y: number, m: number, d: number, h: number, min: number, timeZone: string) {
  const guess = Date.UTC(y, m - 1, d, h, min);
  const first = guess - offset(guess, timeZone);
  return guess - offset(first, timeZone);
}

/** Studio working days from today, each with its open and close instants. */
export function workingDays(studio: Studio, now: number, count: number) {
  const today = wall(now, studio.timeZone);
  const days: { open: number; close: number }[] = [];
  for (let i = 0; days.length < count && i < 60; i++) {
    const date = new Date(Date.UTC(today.y, today.m - 1, today.d + i));
    const weekday = date.getUTCDay() || 7;
    if (!studio.days.includes(weekday)) continue;
    const [y, m, d] = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()];
    days.push({
      open: instant(y, m, d, studio.start, 0, studio.timeZone),
      close: instant(y, m, d, studio.end, 0, studio.timeZone),
    });
  }
  return days;
}

/**
 * Bookable start times: every half hour in studio hours, at least `leadHours` ahead,
 * over the next `count` working days that still have a free slot.
 */
export function consultationSlots(
  studio: Studio,
  minutes: number,
  now: number,
  { count = 6, leadHours = 12, step = 30 } = {},
) {
  const earliest = now + leadHours * 36e5;
  const slots: number[] = [];
  let days = 0;
  for (const { open, close } of workingDays(studio, now, count + 14)) {
    let found = false;
    for (let t = open; t + minutes * 6e4 <= close; t += step * 6e4) {
      if (t < earliest) continue;
      slots.push(t);
      found = true;
    }
    if (found && ++days === count) break;
  }
  return slots;
}

/** Hours of the studio day that fall inside a typical working day (8:00–19:00) in `timeZone`. */
export function overlapHours(open: number, close: number, timeZone: string) {
  let half = 0;
  for (let t = open; t < close; t += 18e5) {
    const h = wall(t, timeZone).h;
    if (h >= 8 && h < 19) half++;
  }
  return half / 2;
}

/** The local clock time at `time` in `timeZone`, as fractional hours (9.5 = 9:30). */
export function localHour(time: number, timeZone: string) {
  const w = wall(time, timeZone);
  return w.h + w.min / 60;
}

/** Whole days between the studio date and the local date at `time` (−1, 0 or +1). */
export function dayShift(time: number, studioZone: string, timeZone: string) {
  const a = wall(time, studioZone);
  const b = wall(time, timeZone);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 864e5);
}

/** A date key such as 2026-12-21 in `timeZone`, for grouping slots by local day. */
export function dayKey(time: number, timeZone?: string) {
  const w = wall(time, timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone);
  return [w.y, String(w.m).padStart(2, "0"), String(w.d).padStart(2, "0")].join("-");
}
