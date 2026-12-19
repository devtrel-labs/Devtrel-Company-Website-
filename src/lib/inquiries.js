// Keep these lists in step with the options in src/components/dialogs/ProjectBrief.tsx.
export const acceptedServices = new Set(["web", "ai", "security", "growth"]);
export const acceptedBudgets = new Set(["under-5k", "5k-15k", "15k-50k", "50k-plus", "unsure"]);
export const acceptedTimelines = new Set(["now", "1-3-months", "3-6-months", "exploring"]);
const required = ["id", "name", "email", "services", "project", "website"];
// Optional so that briefs sent from an older cached page are still accepted.
const optional = ["company", "budget", "timeline", "call", "timezone"];
const allowed = new Set([...required, ...optional]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const instant = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/;
const zone = /^[A-Za-z][A-Za-z0-9_+\-/]{0,63}$/;
const control = /[\x00-\x1f\x7f]/;
const limit = 24 * 1024;
const day = 864e5;

const columns = [
  "id",
  "name",
  "email",
  "company",
  "services",
  "budget",
  "timeline",
  "project",
  "call_at",
  "timezone",
];
// Retries with the same id and payload are safe. Conflicting submissions must never overwrite a brief.
const insertInquiry = `
  INSERT INTO inquiries (${columns.join(", ")}) VALUES (${columns.map(() => "?").join(", ")})
  ON CONFLICT(id) DO UPDATE SET id = excluded.id
  WHERE ${columns
    .slice(1)
    .map((c) => `inquiries.${c} = excluded.${c}`)
    .join(" AND ")}
`;

/** @param {unknown} value */
const text = (value) =>
  typeof value === "string" ? value.trim() : value === undefined ? "" : null;

/** A requested call must be a whole minute between one hour ago and 120 days ahead. @param {string} value */
function validCall(value) {
  const time = Date.parse(value);
  const now = Date.now();
  return (
    instant.test(value) &&
    Number.isFinite(time) &&
    new Date(time).toISOString() === value &&
    time > now - day / 24 &&
    time < now + 120 * day
  );
}

/** @param {number} status @param {string} [error] */
export function reply(status, error) {
  return Response.json(error ? { ok: false, error } : { ok: true }, {
    status,
    headers: {
      "Cache-Control": "no-store",
      ...(status === 405 ? { Allow: "POST" } : {}),
    },
  });
}

/**
 * The Node and D1 adapters use this same handler, including its parameterized query.
 * @param {Request} request
 * @param {(sql: string, values: string[]) => Promise<number>} execute
 * @param {string} expectedOrigin
 */
export async function submitInquiry(request, execute, expectedOrigin) {
  if (request.method !== "POST") return reply(405, "Use POST to send a project inquiry.");
  const origin = request.headers.get("Origin");
  if (origin !== null && origin !== expectedOrigin)
    return reply(403, "Please send the form from this site.");
  const type = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return reply(415, "Please send a JSON request.");
  if (Number(request.headers.get("Content-Length")) > limit)
    return reply(413, "Your inquiry is too long.");

  // Enforce the byte limit even on requests with no Content-Length.
  let data;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply(400, "Please include your project details.");
    const buffer = new Uint8Array(limit);
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (size + value.byteLength > limit) {
        reader.cancel().catch(() => {});
        return reply(413, "Your inquiry is too long.");
      }
      buffer.set(value, size);
      size += value.byteLength;
    }
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, size)));
  } catch {
    return reply(400, "The form data could not be read.");
  }

  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data) ||
    !required.every((key) => Object.hasOwn(data, key)) ||
    !Object.keys(data).every((key) => allowed.has(key)) ||
    data.website !== "" ||
    typeof data.id !== "string" ||
    !uuid.test(data.id)
  ) {
    return reply(400, "Please reload the form and try again.");
  }
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim() : "";
  const project = typeof data.project === "string" ? data.project.trim() : "";
  const services = data.services;
  const company = text(data.company);
  const budget = text(data.budget);
  const timeline = text(data.timeline);
  const call = text(data.call);
  const timezone = text(data.timezone);
  if (!name || name.length > 100 || control.test(name)) {
    return reply(400, "Please enter your name using up to 100 characters.");
  }
  if (
    email.length > 254 ||
    !/^[^\s@\x00-\x1f\x7f]+@[^\s@.\x00-\x1f\x7f]+(?:\.[^\s@.\x00-\x1f\x7f]+)+$/.test(email)
  ) {
    return reply(400, "Please enter a valid email address.");
  }
  if (
    !Array.isArray(services) ||
    !services.length ||
    services.length > acceptedServices.size ||
    !services.every((service) =>
      service === "unsure" ? services.length === 1 : acceptedServices.has(service),
    ) ||
    new Set(services).size !== services.length
  ) {
    return reply(400, "Please select one or more services from the list.");
  }
  if (project.length < 10 || project.length > 3000 || project.includes("\0")) {
    return reply(400, "Please describe your project in 10 to 3,000 characters.");
  }
  if (company === null || company.length > 120 || control.test(company)) {
    return reply(400, "Please enter your company name using up to 120 characters.");
  }
  if (budget === null || (budget && !acceptedBudgets.has(budget))) {
    return reply(400, "Please choose a budget range from the list.");
  }
  if (timeline === null || (timeline && !acceptedTimelines.has(timeline))) {
    return reply(400, "Please choose a timeline from the list.");
  }
  if (call === null || (call && !validCall(call))) {
    return reply(400, "Please choose a call time from the list of available times.");
  }
  if (timezone === null || (timezone && !zone.test(timezone))) {
    return reply(400, "Please reload the form and try again.");
  }

  try {
    const changes = await execute(insertInquiry, [
      data.id.toLowerCase(),
      name,
      email,
      company,
      JSON.stringify(services.sort()),
      budget,
      timeline,
      project,
      call,
      timezone,
    ]);
    if (changes === 1) return reply(200);
    if (changes === 0)
      return reply(
        409,
        "This form has already been submitted with different details. Please start a new inquiry.",
      );
  } catch {
    // Database errors can contain submitted values. Keep them out of responses and logs.
  }
  return reply(503, "We could not save your inquiry. Please try again.");
}
