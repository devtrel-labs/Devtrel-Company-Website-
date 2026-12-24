import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import next from "next";

const services = ["web", "ai", "security", "growth"];
const blueprints = [
  "self-service-booking",
  "offline-field-app",
  "inbox-to-crm",
  "role-based-access",
  "compliance-readiness",
  "search-to-inquiry",
];

test(
  "serve the six pages and legal notices, and persist one brief across a retry",
  { timeout: 30000 },
  async (t) => {
    const folder = mkdtempSync(join(tmpdir(), "devtrel-test-"));
    const filename = join(folder, "test.sqlite");
    process.env.DEVTREL_DB_PATH = filename;
    const app = next({ dev: false, dir: process.cwd() });
    const server = createServer(app.getRequestHandler());
    t.after(async () => {
      server.closeAllConnections();
      if (server.listening) await new Promise((done) => server.close(done));
      await app.close();
      rmSync(folder, { recursive: true, force: true });
    });
    await app.prepare();
    await new Promise((resolve, reject) =>
      server.once("error", reject).listen(0, "127.0.0.1", resolve),
    );
    const origin = "http://127.0.0.1:" + server.address().port;
    // This test always targets its own temporary server and database.
    process.env.DEVTREL_SITE_ORIGIN = origin;

    // Sitemap: exactly the five pages plus the two notices.
    const sitemap = await fetch(origin + "/sitemap.xml");
    assert.equal(sitemap.status, 200);
    const xml = await sitemap.text();
    const urls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), ([, loc]) => new URL(loc));
    const routes = new Set(urls.map((url) => url.pathname));
    assert.equal(routes.size, urls.length, "Duplicate sitemap URL");
    assert.deepEqual([...routes].sort(), [
      "/",
      "/about",
      "/book-a-meeting",
      "/contact",
      "/privacy",
      "/services",
      "/solutions",
      "/terms",
    ]);
    const base = new URL(
      process.env.NEXT_PUBLIC_SITE_URL || "https://devtrels-apex.chicfennel5.chatgpt.site",
    );
    for (const url of urls) assert.equal(url.origin, base.origin);

    const pages = new Map();
    for (const path of routes) {
      const res = await fetch(origin + path, { redirect: "manual" });
      assert.equal(res.status, 200, "Missing route " + path);
      const html = await res.text();
      assert.match(html, /<h1\b/, "Missing page heading " + path);
      pages.set(path, html);
    }

    // Internal links and anchors. Only inspect the rendered HTML.
    const linked = new Set(["/"]);
    for (const [path, markup] of pages) {
      for (const [, href] of markup.matchAll(/<a\s[^>]*?\bhref="([^"]+)"/gi)) {
        const url = new URL(href, new URL(path, base));
        if (url.origin !== base.origin) continue;
        const destination = pages.get(url.pathname);
        assert.ok(destination, "Broken link from " + path + " to " + href);
        if (url.pathname !== path) linked.add(url.pathname);
        if (url.hash)
          assert.ok(
            destination.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'),
            "Missing anchor from " + path + " to " + href,
          );
      }
    }
    for (const route of routes) assert.ok(linked.has(route), "Unlinked page " + route);

    // Every page shares the navigation and points visitors to the one booking page.
    for (const [path, body] of pages) {
      for (const label of ["Services", "Solutions", "About", "Contact"])
        assert.match(body, new RegExp(">" + label + "<"), label + " missing from nav on " + path);
      assert.ok(body.includes(">Book a meeting<"), "Booking CTA missing on " + path);
      assert.doesNotMatch(body, /href="\/contact#book"|<a [^>]*>Book a (?:consultation|call)</, "Old booking link on " + path);
      assert.doesNotMatch(
        body,
        /Routecraft|Fieldbook|Sample reviews|Try Split|studio reel|customer testimonials|trusted by|Social media (?:marketing|advertising)|href="\/(?:work|dispatch|standards|process|industries|insights|careers|faq)(?:["/#])/i,
        "Retired content on " + path,
      );
    }

    const missing = await fetch(origin + "/_missing-agency-route");
    assert.equal(missing.status, 404);
    await missing.text();

    // Home: three pillars, four service tabs, four process steps.
    const home = pages.get("/");
    for (const expected of [
      "Development without limits",
      "DevTrel Technologies",
      'id="pillars"',
      'id="pillar-build"',
      'id="pillar-protect"',
      'id="pillar-grow"',
      'id="services"',
      'id="process"',
      'id="faq"',
      'id="run"',
      "Interactive mobile prototype with sample data",
      "/motion/services/mobile.webp",
      "/motion/word.svg",
      "/_next/static/",
      'href="/book-a-meeting?type=discovery-call#schedule"',
    ]) {
      assert.ok(home.includes(expected), "Missing " + expected + " on the home page");
    }
    assert.equal(home.match(/role="tabpanel"/g)?.length, 4);
    for (const id of services) {
      assert.ok(home.includes('id="scope-' + id + '"'), "Missing home tab " + id);
      assert.ok(home.includes('data-service="' + id + '"'));
      assert.ok(home.includes('href="/services#service-' + id + '"'));
    }
    for (const step of ["Discover", "Plan", "Build", "Launch"]) assert.ok(home.includes(step));
    const phone = home.split('class="phone-photo"')[1].split("</button>")[0];
    assert.match(phone, /class="phone-mark"/);
    assert.ok((home.match(/data-open="run"/g)?.length ?? 0) >= 1);
    assert.equal(home.match(/aria-label="Kilometre /g)?.length, 5);

    // Services: four lines with stack, deliverables and a sample, plus engagement models.
    const page = pages.get("/services");
    for (const id of services) {
      assert.ok(page.includes('id="service-' + id + '"'), "Missing service " + id);
      assert.ok(page.includes('id="details-' + id + '"'), "Missing details for " + id);
      assert.ok(page.includes('data-service="' + id + '"'));
    }
    for (const heading of ["Tech stack", "Sample deliverables", 'id="engagement"']) {
      assert.ok(page.includes(heading), "Missing " + heading + " on /services");
    }
    for (const model of [
      "Discovery sprint",
      "Fixed-scope project",
      "Monthly retainer",
      "Dedicated team",
    ])
      assert.ok(page.includes(model), "Missing engagement model " + model);
    for (const part of ["socket", "coil", "switch", "cap"]) {
      const img = "/motion/key/" + part + ".webp";
      assert.ok(page.includes(img));
      const response = await fetch(origin + img);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("content-type"), "image/webp");
      assert.ok((await response.arrayBuffer()).byteLength > 1000);
    }

    // Solutions: Problem → System → Outcome for each blueprint, labelled honestly.
    const solutions = pages.get("/solutions");
    for (const id of blueprints) {
      const block = solutions.split('id="' + id + '"')[1]?.split("</article>")[0];
      assert.ok(block, "Missing blueprint " + id);
      for (const part of ["Problem", "System", "Outcome", "What we’d measure"])
        assert.ok(block.includes(part), part + " missing from " + id);
    }
    assert.match(solutions, /not client results/);

    // About: mission and promise. The team section stays hidden until team.ts has entries.
    const about = pages.get("/about");
    for (const expected of ['id="promise"', "Our mission", "Build", "Protect", "Grow"])
      assert.ok(about.includes(expected), "Missing " + expected + " on /about");

    // Booking page: step 1 (choose a meeting) and step 2 (pick a time) for all three meetings.
    const book = pages.get("/book-a-meeting");
    for (const expected of [
      'id="booking"',
      'id="schedule"',
      'id="next"',
      'id="faq"',
      'data-type="discovery-call"',
      'data-type="project-consultation"',
      'data-type="technical-meeting"',
      "Step 1 of 2",
      "Step 2 of 2",
    ]) {
      assert.ok(book.includes(expected), "Missing " + expected + " on /book-a-meeting");
    }

    // Contact: structured brief, a link to the booking page, coverage and pre-sales questions.
    const contact = pages.get("/contact");
    for (const expected of [
      'id="book" href="/book-a-meeting"',
      'id="brief"',
      'id="hours"',
      'id="faq"',
      'name="company"',
      'name="budget"',
      'name="timeline"',
      'action="/api/inquiries"',
    ]) {
      assert.ok(contact.includes(expected), "Missing " + expected + " on /contact");
    }
    for (const id of [...services, "unsure"])
      assert.ok(contact.includes('value="' + id + '"'), "Missing brief option " + id);
    assert.ok((contact.match(/<details\b/g) || []).length >= 5, "Missing pre-sales questions");

    // Retired URLs redirect to the closest new page.
    for (const [path, destination] of [
      ["/work", "/solutions"],
      ["/work/routecraft", "/solutions"],
      ["/dispatch.html", "/solutions"],
      ["/standards", "/solutions"],
      ["/industries/logistics", "/solutions"],
      ["/insights/compare-software-estimates", "/solutions"],
      ["/process", "/"],
      ["/careers", "/about"],
      ["/faq", "/contact"],
      ["/book", "/book-a-meeting"],
      ["/book-a-call", "/book-a-meeting"],
      ["/services/web-development", "/services"],
      ["/services/social-media-advertising", "/services"],
    ]) {
      const res = await fetch(origin + path, { redirect: "manual" });
      assert.ok([307, 308].includes(res.status), "Legacy link failed " + path);
      assert.equal(new URL(res.headers.get("location"), origin).pathname, destination, path);
      await res.text();
    }

    // One brief with a requested call is saved once, even when retried.
    const call = new Date(Math.ceil(Date.now() / 36e5) * 36e5 + 3 * 864e5).toISOString();
    const payload = {
      id: randomUUID(),
      name: "Local Test",
      email: "local@example.test",
      company: "Example Co",
      services: ["security", "web"],
      budget: "15k-50k",
      timeline: "1-3-months",
      project: "Local test of a portal security review and rebuild.",
      call,
      timezone: "Europe/London",
      website: "",
    };
    for (let attempt = 0; attempt < 2; attempt++) {
      const response = await fetch(origin + "/api/inquiries", {
        method: "POST",
        headers: { origin, "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true });
    }
    const db = new DatabaseSync(filename, { readOnly: true });
    try {
      assert.equal(db.prepare("SELECT count(*) AS total FROM inquiries").get().total, 1);
      const row = db.prepare("SELECT id, services, budget, call_at FROM inquiries").get();
      assert.equal(row.id, payload.id);
      assert.deepEqual(JSON.parse(row.services), ["security", "web"]);
      assert.equal(row.budget, "15k-50k");
      assert.equal(row.call_at, call);
    } finally {
      db.close();
    }
  },
);
