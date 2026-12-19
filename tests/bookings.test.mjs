import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import worker from "../server/index.js";
import { receiveCalWebhook, sign } from "../src/lib/bookings.js";
import { migrate } from "../src/lib/inquiry-store.ts";

const secret = "test-webhook-secret";
const endpoint = "https://devtrel.test/api/cal-webhook";
const folder = new URL("../drizzle/", import.meta.url);

function database() {
  const db = new DatabaseSync(":memory:");
  for (const f of readdirSync(folder)
    .filter((f) => f.endsWith(".sql"))
    .sort())
    db.exec(readFileSync(new URL(f, folder), "utf8"));
  return db;
}

// A booking event shaped like Cal.com's webhook payload.
function event(trigger, createdAt, fields = {}) {
  return {
    triggerEvent: trigger,
    createdAt,
    payload: {
      uid: "bk_123",
      type: "discovery-call",
      title: "Free Discovery Call between Devtrel and Pat",
      startTime: "2027-01-12T15:00:00Z",
      endTime: "2027-01-12T15:30:00Z",
      status: "ACCEPTED",
      attendees: [{ name: "Pat O'Neil", email: "pat@example.test", timeZone: "America/New_York" }],
      responses: {
        name: { label: "Your name", value: "Pat O'Neil" },
        email: { label: "Email", value: "pat@example.test" },
        company: { label: "Company", value: "Example Co" },
        service: { label: "Service", value: "AI Automation" },
        budget: { label: "Budget", value: "$15k–$50k" },
        timeline: "In 1–3 months",
        notes: { label: "Notes", value: "Not stored by the website." },
      },
      metadata: { videoCallUrl: "https://meet.google.com/abc-defg-hij" },
      ...fields,
    },
  };
}

async function post(body, { key = secret, signature } = {}) {
  const raw = new TextEncoder().encode(typeof body === "string" ? body : JSON.stringify(body));
  return new Request(endpoint, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-cal-signature-256": signature ?? (await sign(key, raw)),
    },
    body: raw,
  });
}

for (const mode of ["SQLite", "Worker"]) {
  test(
    mode + ": bookings are created, repeated, rescheduled and cancelled idempotently",
    async (t) => {
      const db = database();
      t.after(() => db.close());
      const execute = async (sql, values) => Number(db.prepare(sql).run(...values).changes);
      const DB = {
        prepare: (sql) => ({
          bind: (...values) => ({
            run: async () => ({ success: true, meta: { changes: await execute(sql, values) } }),
          }),
        }),
      };
      const send = (request) =>
        mode === "SQLite"
          ? receiveCalWebhook(request, execute, secret)
          : worker.fetch(request, { DB, CALCOM_WEBHOOK_SECRET: secret });
      const row = (uid) => db.prepare("SELECT * FROM bookings WHERE uid = ?").get(uid);

      const created = event("BOOKING_CREATED", "2027-01-05T10:00:00.000Z");
      assert.equal((await send(await post(created))).status, 200);
      assert.equal((await send(await post(created))).status, 200, "repeat delivery");
      assert.equal(db.prepare("SELECT count(*) AS n FROM bookings").get().n, 1);
      const saved = row("bk_123");
      assert.equal(saved.status, "accepted");
      assert.equal(saved.event_type, "discovery-call");
      assert.equal(saved.start_time, "2027-01-12T15:00:00.000Z");
      assert.equal(saved.attendee_email, "pat@example.test");
      assert.equal(saved.attendee_timezone, "America/New_York");
      assert.equal(saved.company, "Example Co");
      assert.equal(saved.service, "AI Automation");
      assert.equal(saved.budget, "$15k–$50k");
      assert.equal(saved.timeline, "In 1–3 months");
      assert.equal(saved.meeting_url, "https://meet.google.com/abc-defg-hij");
      assert.ok(!Object.values(saved).includes("Not stored by the website."));

      // Reschedule: Cal.com creates a new booking and points at the old one.
      const moved = event("BOOKING_RESCHEDULED", "2027-01-06T09:00:00.000Z", {
        uid: "bk_456",
        rescheduleUid: "bk_123",
        startTime: "2027-01-14T16:00:00Z",
        endTime: "2027-01-14T16:30:00Z",
      });
      assert.equal((await send(await post(moved))).status, 200);
      assert.equal(row("bk_123").status, "rescheduled");
      assert.equal(row("bk_123").rescheduled_to, "bk_456");
      assert.equal(row("bk_456").status, "accepted");
      assert.equal(row("bk_456").start_time, "2027-01-14T16:00:00.000Z");

      // A late, older delivery must not undo the reschedule.
      assert.equal((await send(await post(created))).status, 200);
      assert.equal(row("bk_123").status, "rescheduled");

      // Cancellation, then an out-of-order "created" for the same booking.
      const cancelled = event("BOOKING_CANCELLED", "2027-01-07T09:00:00.000Z", {
        uid: "bk_456",
        status: "CANCELLED",
      });
      assert.equal((await send(await post(cancelled))).status, 200);
      assert.equal(row("bk_456").status, "cancelled");
      const stale = event("BOOKING_CREATED", "2027-01-06T09:00:00.000Z", { uid: "bk_456" });
      assert.equal((await send(await post(stale))).status, 200);
      assert.equal(row("bk_456").status, "cancelled");

      // Bookings that need confirmation.
      const requested = event("BOOKING_REQUESTED", "2027-01-08T09:00:00.000Z", {
        uid: "bk_789",
        status: "PENDING",
      });
      assert.equal((await send(await post(requested))).status, 200);
      assert.equal(row("bk_789").status, "pending");
      assert.equal(db.prepare("SELECT count(*) AS n FROM bookings").get().n, 3);
    },
  );
}

test("unsigned, tampered or unconfigured webhooks are rejected before storage", async () => {
  let writes = 0;
  const execute = async () => ++writes;
  const body = event("BOOKING_CREATED", "2027-01-05T10:00:00.000Z");
  const cases = [
    [await post(body, { signature: "" }), 401],
    [await post(body, { key: "wrong-secret" }), 401],
    [await post(body, { signature: "zz" }), 401],
    [new Request(endpoint), 405],
    [await post("{not json"), 400],
    [await post(event("BOOKING_CREATED", "2027-01-05T10:00:00.000Z", { uid: "../../etc" })), 400],
    [await post(event("BOOKING_CREATED", "2027-01-05T10:00:00.000Z", { uid: "" })), 400],
  ];
  for (const [request, status] of cases) {
    const response = await receiveCalWebhook(request, execute, secret);
    assert.equal(response.status, status);
    assert.equal(response.headers.get("cache-control"), "no-store");
  }
  // A signed body changed in transit fails verification.
  const raw = new TextEncoder().encode(JSON.stringify(body));
  const tampered = new Request(endpoint, {
    method: "POST",
    headers: { "x-cal-signature-256": await sign(secret, raw) },
    body: JSON.stringify({ ...body, triggerEvent: "BOOKING_CANCELLED" }),
  });
  assert.equal((await receiveCalWebhook(tampered, execute, secret)).status, 401);
  assert.equal((await receiveCalWebhook(await post(body), execute, "")).status, 503);
  const big = await post({ triggerEvent: "PING", pad: "x".repeat(300 * 1024) });
  assert.equal((await receiveCalWebhook(big, execute, secret)).status, 413);
  assert.equal(writes, 0);
});

test("test pings and untracked events are acknowledged without storage", async () => {
  let writes = 0;
  for (const trigger of ["PING", "MEETING_ENDED", "BOOKING_PAID"]) {
    const response = await receiveCalWebhook(
      await post({ triggerEvent: trigger, payload: {} }),
      async () => ++writes,
      secret,
    );
    assert.equal(response.status, 200, trigger);
  }
  assert.equal(writes, 0);
});

test("storage failures are reported for retry without leaking booking data", async () => {
  const response = await receiveCalWebhook(
    await post(event("BOOKING_CREATED", "2027-01-05T10:00:00.000Z")),
    async () => {
      throw new Error("pat@example.test");
    },
    secret,
  );
  assert.equal(response.status, 503);
  assert.equal((await response.text()).includes("pat@example.test"), false);
});

test("the Node store creates the bookings table once alongside existing inquiries", () => {
  const db = new DatabaseSync(":memory:");
  migrate(db);
  migrate(db);
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type IN ('table', 'index') ORDER BY name")
    .all()
    .map((r) => r.name);
  for (const name of ["bookings", "bookings_start_time", "inquiries"])
    assert.ok(tables.includes(name));
  db.close();
});
