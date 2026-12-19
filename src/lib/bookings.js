import { reply } from "./inquiries.js";

// Cal.com webhook receiver. Cal.com stays the source of truth for bookings: this keeps a
// minimal record of each booking's status for follow-up, next to the project briefs.
// The Node route and the hosted Worker both use this handler and its parameterized queries.

const limit = 256 * 1024;
const handled = {
  BOOKING_CREATED: "",
  BOOKING_REQUESTED: "pending",
  BOOKING_RESCHEDULED: "",
  BOOKING_CANCELLED: "cancelled",
  BOOKING_REJECTED: "rejected",
};
const uidPattern = /^[A-Za-z0-9_-]{1,128}$/;
const control = /[\x00-\x1f\x7f]/g;

const columns = [
  "uid",
  "status",
  "event_type",
  "start_time",
  "end_time",
  "attendee_name",
  "attendee_email",
  "attendee_timezone",
  "company",
  "service",
  "budget",
  "timeline",
  "meeting_url",
  "event_at",
];
// Deliveries can repeat or arrive out of order. A row only moves forward in time, so a late
// "created" can never undo a cancellation, and a repeated delivery changes nothing.
const upsertBooking = `
  INSERT INTO bookings (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})
  ON CONFLICT(uid) DO UPDATE SET ${columns
    .slice(1)
    .map((c) => `${c} = excluded.${c}`)
    .join(", ")}
  WHERE excluded.event_at >= bookings.event_at
`;
const markRescheduled = `
  INSERT INTO bookings (uid, status, rescheduled_to, event_at) VALUES (?, 'rescheduled', ?, ?)
  ON CONFLICT(uid) DO UPDATE SET status = 'rescheduled', rescheduled_to = excluded.rescheduled_to,
    event_at = excluded.event_at
  WHERE excluded.event_at >= bookings.event_at
`;

/** @param {unknown} value @param {number} [max] */
function clean(value, max = 200) {
  if (Array.isArray(value)) value = value.join(", ");
  if (typeof value !== "string" && typeof value !== "number") return "";
  return String(value).replace(control, " ").trim().slice(0, max);
}

/** @param {unknown} value */
function instant(value) {
  const time = Date.parse(String(value ?? ""));
  return Number.isFinite(time) ? new Date(time).toISOString() : "";
}

/** A booking question answer: Cal.com sends { label, value } or the bare value. @param {any} responses @param {string} id */
function answer(responses, id) {
  const entry = responses?.[id];
  return clean(entry && typeof entry === "object" && !Array.isArray(entry) ? entry.value : entry);
}

/** @param {unknown} value */
function meetingUrl(value) {
  try {
    const url = new URL(String(value ?? ""));
    return url.protocol === "https:" ? url.href.slice(0, 500) : "";
  } catch {
    return "";
  }
}

const encoder = new TextEncoder();
/** HMAC-SHA256 of the raw body, hex encoded, as Cal.com sends in X-Cal-Signature-256. */
export async function sign(secret, body) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = new Uint8Array(await crypto.subtle.sign("HMAC", key, body));
  return Array.from(digest, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compare in constant time for equal lengths. @param {string} a @param {string} b */
function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** @param {Request} request */
async function readBody(request) {
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const buffer = new Uint8Array(limit);
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (size + value.byteLength > limit) {
      reader.cancel().catch(() => {});
      return null;
    }
    buffer.set(value, size);
    size += value.byteLength;
  }
  return buffer.slice(0, size);
}

/**
 * @param {Request} request
 * @param {(sql: string, values: string[]) => Promise<number>} execute
 * @param {string} secret The webhook secret set in Cal.com. Without it, nothing is accepted.
 */
export async function receiveCalWebhook(request, execute, secret) {
  if (request.method !== "POST") return reply(405, "Use POST.");
  if (!secret) return reply(503, "Booking webhooks are not configured.");
  let body;
  try {
    body = await readBody(request);
  } catch {
    return reply(400, "The request could not be read.");
  }
  if (!body) return reply(413, "The request is too large.");

  const signature = (request.headers.get("X-Cal-Signature-256") || "").trim().toLowerCase();
  if (!signature || !same(signature, await sign(secret, body))) {
    return reply(401, "Invalid signature.");
  }

  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body));
  } catch {
    return reply(400, "The request is not valid JSON.");
  }
  const trigger = data?.triggerEvent;
  // Acknowledge Cal.com's test ping and events this site does not track, so they are not retried.
  if (typeof trigger !== "string" || !Object.hasOwn(handled, trigger)) return reply(200);

  const p = data.payload;
  const uid = typeof p?.uid === "string" ? p.uid : "";
  if (!uidPattern.test(uid)) return reply(400, "The booking has no valid id.");
  const at = instant(data.createdAt) || new Date().toISOString();
  const attendee = Array.isArray(p.attendees) ? p.attendees[0] : undefined;
  const status =
    handled[trigger] ||
    clean(p.status, 20).toLowerCase() ||
    (trigger === "BOOKING_CREATED" ? "accepted" : "");

  try {
    const changes = await execute(upsertBooking, [
      uid,
      status,
      clean(p.type ?? p.eventType?.slug, 120),
      instant(p.startTime),
      instant(p.endTime),
      clean(attendee?.name ?? answer(p.responses, "name"), 120),
      clean(attendee?.email ?? answer(p.responses, "email"), 254),
      clean(attendee?.timeZone, 64),
      answer(p.responses, "company"),
      answer(p.responses, "service"),
      answer(p.responses, "budget"),
      answer(p.responses, "timeline"),
      meetingUrl(p.metadata?.videoCallUrl),
      at,
    ]);
    if (changes < 0) throw new Error("write failed");
    const previous = typeof p.rescheduleUid === "string" ? p.rescheduleUid : "";
    if (trigger === "BOOKING_RESCHEDULED" && uidPattern.test(previous) && previous !== uid) {
      if ((await execute(markRescheduled, [previous, uid, at])) < 0)
        throw new Error("write failed");
    }
    return reply(200);
  } catch {
    // Database errors can contain submitted values. Keep them out of responses and logs.
    return reply(503, "The booking could not be saved. Please retry.");
  }
}
