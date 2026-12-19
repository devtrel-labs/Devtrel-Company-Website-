import assert from "node:assert/strict";
import test from "node:test";
import worker from "../server/index.js";
import { findRedirect, legacy, nextRedirects } from "../src/lib/redirects.js";
import {
  consultationSlots,
  dayShift,
  instant,
  overlapHours,
  workingDays,
} from "../src/lib/slots.ts";

test("retired pages redirect to the closest new page", async () => {
  const cases = {
    "/work": "/solutions",
    "/work/old-case": "/solutions",
    "/work.html": "/solutions",
    "/dispatch.html": "/solutions",
    "/standards": "/solutions",
    "/standards/": "/solutions",
    "/industries": "/solutions",
    "/industries/logistics": "/solutions",
    "/insights/compare-software-estimates": "/solutions",
    "/process": "/#process",
    "/careers.html": "/about",
    "/faq": "/contact#faq",
    "/services/seo": "/services#service-growth",
    "/services/mobile-app-development": "/services#service-web",
  };
  for (const [path, destination] of Object.entries(cases)) {
    assert.equal(findRedirect(path), destination, path);
    const response = await worker.fetch(new Request("https://devtrel.test" + path), {});
    assert.equal(response.status, 307, path);
    assert.equal(response.headers.get("location"), "https://devtrel.test" + destination, path);
  }
  for (const path of [
    "/",
    "/services",
    "/services.html",
    "/solutions",
    "/about",
    "/contact",
    "/workshop",
  ])
    assert.equal(findRedirect(path), null, path);
  assert.ok(nextRedirects().length >= legacy.length);
});

test("instants convert across daylight saving time", () => {
  // 09:00 in London is 08:00 UTC in summer and 09:00 UTC in winter.
  assert.equal(
    new Date(instant(2026, 7, 1, 9, 0, "Europe/London")).toISOString(),
    "2026-07-01T08:00:00.000Z",
  );
  assert.equal(
    new Date(instant(2026, 1, 5, 9, 0, "Europe/London")).toISOString(),
    "2026-01-05T09:00:00.000Z",
  );
  assert.equal(
    new Date(instant(2026, 3, 9, 9, 0, "Asia/Karachi")).toISOString(),
    "2026-03-09T04:00:00.000Z",
  );
});

test("consultation slots fall in studio hours on working days, after the lead time", () => {
  const studio = { timeZone: "Europe/Berlin", days: [1, 2, 3, 4, 5], start: 9, end: 18 };
  const now = Date.parse("2026-12-18T15:00:00Z"); // A Friday afternoon in Berlin.
  const slots = consultationSlots(studio, 30, now);
  assert.ok(slots.length > 0);
  assert.ok(slots[0] >= now + 12 * 36e5);
  const hours = new Intl.DateTimeFormat("en-GB", {
    timeZone: studio.timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  for (const t of slots) {
    const text = hours.format(t);
    assert.match(text, /^(Mon|Tue|Wed|Thu|Fri) /, text);
    const [h, m] = text.slice(4).split(":").map(Number);
    assert.ok(h * 60 + m >= 9 * 60 && h * 60 + m + 30 <= 18 * 60, text);
  }
  // Six working days of 18 half-hour slots each.
  assert.equal(slots.length, 6 * 18);
  assert.equal(new Date(slots[0]).toISOString(), "2026-12-21T08:00:00.000Z");
});

test("coverage reports overlap and date changes per region", () => {
  const studio = { timeZone: "UTC", days: [1, 2, 3, 4, 5], start: 9, end: 18 };
  const [day] = workingDays(studio, Date.parse("2026-12-21T00:00:00Z"), 1);
  assert.equal(overlapHours(day.open, day.close, "UTC"), 9);
  assert.equal(overlapHours(day.open, day.close, "Europe/London"), 9);
  assert.ok(overlapHours(day.open, day.close, "Australia/Sydney") < 3);
  assert.equal(dayShift(day.close, "UTC", "Australia/Sydney"), 1);
  assert.equal(dayShift(day.open, "UTC", "America/New_York"), 0);
});
