import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import worker from "../server/index.js";
import { submitInquiry } from "../src/lib/inquiries.js";
import { migrate } from "../src/lib/inquiry-store.ts";

const origin = "https://devtrel.test";
const endpoint = origin + "/api/inquiries";
const folder = new URL("../drizzle/", import.meta.url);
const migrations = readdirSync(folder)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(new URL(f, folder), "utf8"));
const allServices = ["web", "ai", "security", "growth"];
const soon = new Date(Math.ceil(Date.now() / 36e5) * 36e5 + 2 * 864e5).toISOString();
const brief = {
  id: "A1234567-0123-4567-89AB-0123456789AB",
  name: "  Pat O'Neil  ",
  email: "pat@example.test",
  company: "  Example Co  ",
  services: ["web", "growth", "ai"],
  budget: "15k-50k",
  timeline: "1-3-months",
  project: "  Redesign our booking flow.  ",
  call: soon,
  timezone: "Europe/London",
  website: "",
};

function post(fields = {}, headers = {}) {
  return new Request(endpoint, {
    method: "POST",
    headers: { origin, "content-type": "application/json; charset=utf-8", ...headers },
    body: JSON.stringify({ ...brief, ...fields }),
  });
}
function database() {
  const db = new DatabaseSync(":memory:");
  for (const sql of migrations) db.exec(sql);
  return db;
}

for (const mode of ["SQLite", "D1 adapter"]) {
  test(mode + " stores a normalized brief once and rejects conflicting retries", async (t) => {
    const db = database();
    t.after(() => db.close());
    const execute = (sql, values) => db.prepare(sql).run(...values).changes;
    const DB = {
      prepare: (sql) => ({
        bind: (...values) => ({
          run: () => ({ success: true, meta: { changes: execute(sql, values) } }),
        }),
      }),
    };
    const send = (request) =>
      mode === "SQLite" ? submitInquiry(request, execute, origin) : worker.fetch(request, { DB });

    const result = await send(post());
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { ok: true });
    const retry = await send(
      post({ id: brief.id.toLowerCase(), services: ["growth", "ai", "web"] }),
    );
    assert.equal(retry.status, 200);
    assert.equal((await send(post({ project: "A different project." }))).status, 409);
    assert.equal((await send(post({ services: ["security"] }))).status, 409);
    assert.equal((await send(post({ budget: "under-5k" }))).status, 409);
    assert.equal((await send(post({ call: "" }))).status, 409);

    const rows = db.prepare("SELECT * FROM inquiries").all();
    assert.equal(rows.length, 1);
    const { received_at, ...saved } = rows[0];
    assert.ok(Number.isFinite(Date.parse(received_at)));
    assert.deepEqual(saved, {
      id: brief.id.toLowerCase(),
      name: brief.name.trim(),
      email: brief.email,
      company: brief.company.trim(),
      services: '["ai","growth","web"]',
      budget: brief.budget,
      timeline: brief.timeline,
      project: brief.project.trim(),
      call_at: soon,
      timezone: brief.timezone,
    });
  });
}

test("briefs from an older cached form, without the new fields, are still saved", async () => {
  const db = database();
  const { company, budget, timeline, call, timezone, ...old } = brief;
  const response = await submitInquiry(
    new Request(endpoint, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(old),
    }),
    (sql, values) => db.prepare(sql).run(...values).changes,
    origin,
  );
  assert.equal(response.status, 200);
  const row = db
    .prepare("SELECT company, budget, timeline, call_at, timezone FROM inquiries")
    .get();
  assert.deepEqual(
    { ...row },
    { company: "", budget: "", timeline: "", call_at: "", timezone: "" },
  );
  db.close();
});

test("every service works alone, together, or as Help me decide", async () => {
  for (const services of [...allServices.map((s) => [s]), allServices, ["unsure"]]) {
    let saved;
    const response = await submitInquiry(
      post({ services }),
      async (_, values) => {
        saved = JSON.parse(values[4]);
        return 1;
      },
      origin,
    );
    assert.equal(response.status, 200);
    assert.deepEqual(saved, [...services].sort());
  }
});

test("invalid requests are rejected before touching storage", async () => {
  let writes = 0;
  const cases = [
    [new Request(endpoint), 405],
    [post({}, { origin: "https://other.test" }), 403],
    [post({}, { "content-type": "text/plain" }), 415],
    [post({}, { "content-length": "24577" }), 413],
    [post({ project: "x".repeat(24577) }), 413],
    [
      new Request(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{",
      }),
      400,
    ],
    ...[
      { id: "invalid" },
      { id: undefined },
      { name: " " },
      { email: "no-domain" },
      { website: "filled" },
      { extra: true },
      { services: [] },
      { services: ["ai", "ai"] },
      { services: ["unknown"] },
      { services: ["mobile"] },
      { services: ["social"] },
      { services: ["security", "unsure"] },
      { services: [...allServices, "unsure"] },
      { project: "short" },
      { project: "x".repeat(3001) },
      { company: "x".repeat(121) },
      { company: 4 },
      { budget: "a lot" },
      { timeline: "yesterday" },
      { call: "next Tuesday" },
      { call: "2020-01-01T09:00:00.000Z" },
      { call: new Date(Date.now() + 200 * 864e5).toISOString() },
      { call: soon.replace(":00.000Z", ":30.000Z") },
      { timezone: "Europe/London<script>" },
    ].map((fields) => [post(fields), 400]),
  ];
  for (const [request, status] of cases) {
    const response = await submitInquiry(request, async () => ++writes, origin);
    assert.equal(response.status, status);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.equal((await response.json()).ok, false);
  }
  assert.equal(writes, 0);
});

test("storage failures are retryable and never expose submitted data", async () => {
  const response = await submitInquiry(
    post(),
    async () => {
      throw new Error(brief.email);
    },
    origin,
  );
  assert.equal(response.status, 503);
  assert.equal((await response.text()).includes(brief.email), false);
});

test("the Node store upgrades an existing database once and keeps its rows", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "devtrel-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const db = new DatabaseSync(":memory:");
  t.after(() => db.close());
  db.exec(migrations[0]);
  db.exec(
    "INSERT INTO inquiries (id, name, email, services, project) VALUES ('a', 'Pat', 'p@x.test', '[\"web\"]', 'An older brief.')",
  );
  for (const [i, sql] of migrations.entries())
    writeFileSync(join(dir, String(i).padStart(4, "0") + "_m.sql"), sql);
  migrate(db, dir);
  migrate(db, dir);
  const columns = db
    .prepare("PRAGMA table_info(inquiries)")
    .all()
    .map((c) => c.name);
  assert.deepEqual(columns, [
    "id",
    "received_at",
    "name",
    "email",
    "services",
    "project",
    "company",
    "budget",
    "timeline",
    "call_at",
    "timezone",
  ]);
  assert.equal(db.prepare("SELECT project FROM inquiries").get().project, "An older brief.");
});
