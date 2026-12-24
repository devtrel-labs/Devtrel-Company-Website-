// End-to-end test of the booking flow (/book-a-meeting, and the brief handoff from /contact) in a
// real browser (Edge or Chrome, headless).
//
// It builds the site with a test Cal.com username into .next-e2e, then serves it. Requests to
// the Cal.com embed script are intercepted and answered with a stand-in that implements the
// embed's queue and event API. This verifies the website's side of the integration: loading,
// meeting types, prefill, confirmation states, time zones and fallbacks. It does not contact
// Cal.com, Google Calendar or Google Meet, which need a real account.
//
// Run: npm run test:e2e   (set E2E_SKIP_BUILD=1 to reuse an existing .next-e2e build)
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

const calOrigin = "https://cal.e2e.test";
const env = {
  DEVTREL_DIST_DIR: ".next-e2e",
  NEXT_PUBLIC_CALCOM_USERNAME: "devtrel-e2e",
  NEXT_PUBLIC_CALCOM_EVENT_TYPE: "discovery-call",
  NEXT_PUBLIC_CALCOM_ORIGIN: calOrigin,
  NEXT_PUBLIC_CALCOM_EMBED_URL: calOrigin + "/embed/embed.js",
  NEXT_PUBLIC_CALCOM_LOAD_TIMEOUT_MS: "2500",
};
const browsers = [
  process.env.E2E_BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const browser = browsers.find((b) => existsSync(b));

// Stand-in for Cal.com's embed.js: replays queued instructions and records them.
const stub = (mode) => `(() => {
  const Cal = window.Cal;
  const s = (window.__calStub = { inits: [], inline: [], ui: [], handlers: {}, mode: ${JSON.stringify(mode)},
    emit(action, data) { for (const cb of this.handlers[action] || []) cb({ detail: { type: action, namespace: "devtrel", data } }); } });
  function run(args) {
    const [cmd, opts] = Array.from(args);
    if (cmd === "init") s.inits.push(Array.from(args));
    else if (cmd === "on") (s.handlers[opts.action] ||= []).push(opts.callback);
    else if (cmd === "ui") s.ui.push(opts);
    else if (cmd === "inline") {
      s.inline.push({ calLink: opts.calLink, config: opts.config });
      const el = typeof opts.elementOrSelector === "string" ? document.querySelector(opts.elementOrSelector) : opts.elementOrSelector;
      const frame = document.createElement("div");
      frame.className = "stub-booker";
      frame.style.height = "620px";
      frame.textContent = "Booker for " + opts.calLink;
      el.appendChild(frame);
      if (s.mode !== "silent") setTimeout(() => s.emit("linkReady", {}), 30);
    }
  }
  for (const api of Object.values(Cal.ns)) {
    for (const args of api.q) run(args);
    api.q = { push: run };
  }
})();`;

function cdp(url) {
  const ws = new WebSocket(url);
  let id = 0;
  const pending = new Map();
  const handlers = new Map();
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      const { resolve, reject } = pending.get(m.id);
      pending.delete(m.id);
      m.error ? reject(new Error(m.error.message)) : resolve(m.result);
    } else if (m.method) handlers.get(m.method)?.(m.params);
  });
  return {
    open: new Promise((r) => ws.addEventListener("open", r)),
    send: (method, params = {}) =>
      new Promise((resolve, reject) => {
        const i = ++id;
        pending.set(i, { resolve, reject });
        ws.send(JSON.stringify({ id: i, method, params }));
      }),
    on: (method, fn) => handlers.set(method, fn),
    close: () => ws.close(),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

test(
  "Booking flow",
  { skip: !browser && "No Edge or Chrome found", timeout: 600000 },
  async (t) => {
    const root = process.cwd();
    if (process.env.E2E_SKIP_BUILD !== "1") {
      const require = createRequire(import.meta.url);
      // Next.js adds the build folder to tsconfig.json. Keep the project's file unchanged.
      const tsconfig = readFileSync(join(root, "tsconfig.json"));
      try {
        execFileSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
          cwd: root,
          env: { ...process.env, ...env },
          stdio: "inherit",
        });
      } finally {
        writeFileSync(join(root, "tsconfig.json"), tsconfig);
      }
    }
    const scratch = mkdtempSync(join(tmpdir(), "devtrel-e2e-"));
    const dbPath = join(scratch, "e2e.sqlite");
    Object.assign(process.env, { DEVTREL_DIST_DIR: env.DEVTREL_DIST_DIR, DEVTREL_DB_PATH: dbPath });
    const next = (await import("next")).default;
    const app = next({ dev: false, dir: root });
    await app.prepare();
    const server = createServer(app.getRequestHandler());
    await new Promise((r) => server.listen(0, "127.0.0.1", r));
    const origin = "http://127.0.0.1:" + server.address().port;
    process.env.DEVTREL_SITE_ORIGIN = origin;

    const port = 9400 + Math.floor(Math.random() * 400);
    const proc = spawn(
      browser,
      [
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--hide-scrollbars",
        `--remote-debugging-port=${port}`,
        `--user-data-dir=${join(scratch, "profile")}`,
        "about:blank",
      ],
      { stdio: "ignore" },
    );
    t.after(async () => {
      proc.kill();
      server.closeAllConnections();
      await new Promise((r) => server.close(r));
      await app.close();
      await sleep(300);
      rmSync(scratch, { recursive: true, force: true });
    });

    let target;
    for (let i = 0; i < 60 && !target; i++) {
      await sleep(250);
      try {
        const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
        target = list.find((x) => x.type === "page");
      } catch {}
    }
    assert.ok(target, "Browser did not start");
    const page = cdp(target.webSocketDebuggerUrl);
    await page.open;
    t.after(() => page.close());

    let mode = "ok";
    page.on("Fetch.requestPaused", ({ requestId }) => {
      if (mode === "fail") page.send("Fetch.failRequest", { requestId, errorReason: "Failed" });
      else
        page.send("Fetch.fulfillRequest", {
          requestId,
          responseCode: 200,
          responseHeaders: [{ name: "Content-Type", value: "text/javascript" }],
          body: Buffer.from(stub(mode)).toString("base64"),
        });
    });
    await page.send("Page.enable");
    await page.send("Runtime.enable");
    await page.send("Fetch.enable", { patterns: [{ urlPattern: calOrigin + "/*" }] });

    async function evaluate(expression) {
      const r = await page.send("Runtime.evaluate", {
        expression,
        returnByValue: true,
        awaitPromise: true,
      });
      if (r.exceptionDetails)
        throw new Error(r.exceptionDetails.exception?.description ?? expression);
      return r.result.value;
    }
    async function waitFor(expression, what, ms = 8000) {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (await evaluate(`!!(${expression})`)) return;
        await sleep(100);
      }
      assert.fail("Timed out waiting for " + what);
    }
    async function open({
      as = "ok",
      zone = "America/New_York",
      width = 1440,
      height = 900,
      path = "/book-a-meeting",
      clear = true,
    } = {}) {
      mode = as;
      await page.send("Emulation.setTimezoneOverride", { timezoneId: zone });
      await page.send("Emulation.setDeviceMetricsOverride", {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: width < 700,
      });
      // Forget a brief handed over by an earlier test (no storage on about:blank).
      if (clear) await evaluate("try { sessionStorage.clear() } catch {}");
      await page.send("Page.navigate", { url: origin + path });
      await waitFor(
        "document.readyState === 'complete' && document.querySelector('#schedule')",
        "page",
      );
      await evaluate("document.querySelector('#schedule').scrollIntoView()");
    }
    // Optional screenshots for a visual check: set E2E_SHOTS to a folder.
    async function shot(name, selector) {
      if (!process.env.E2E_SHOTS) return;
      if (selector)
        await evaluate(
          `document.querySelector(${JSON.stringify(selector)}).scrollIntoView({ block: "center" })`,
        );
      await sleep(500);
      const { data } = await page.send("Page.captureScreenshot", { format: "png" });
      writeFileSync(join(process.env.E2E_SHOTS, name + ".png"), Buffer.from(data, "base64"));
    }
    const text = (selector) =>
      evaluate(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ""`);
    const emit = (action, data) =>
      evaluate(`window.__calStub.emit(${JSON.stringify(action)}, ${JSON.stringify(data)})`);
    const booked = {
      uid: "e2e-booking-1",
      title: "Free Discovery Call",
      startTime: "2027-03-10T15:00:00.000Z",
      endTime: "2027-03-10T15:30:00.000Z",
      eventTypeId: 1,
      status: "ACCEPTED",
      paymentRequired: false,
      isRecurring: false,
      videoCallUrl: "https://meet.google.com/abc-defg-hij",
    };

    const pressed = () =>
      evaluate(
        "[...document.querySelectorAll('.bk-card button[aria-pressed=true]')].map(b => b.dataset.type)",
      );

    await t.test("step 1 offers three calls and step 2 loads the booker for the default", async () => {
      await open();
      await waitFor("window.__calStub?.inline.length === 1", "inline booker");
      const stubState = await evaluate("JSON.parse(JSON.stringify(window.__calStub))");
      assert.deepEqual(stubState.inits[0], ["init", "devtrel", { origin: calOrigin }]);
      assert.equal(stubState.inline[0].calLink, "devtrel-team/discovery-call");
      assert.equal(stubState.ui[0].theme, "light");
      await waitFor("document.querySelector('.ct-cal-frame[data-phase=ready]')", "ready state");
      assert.equal(
        await evaluate("document.querySelectorAll('#booking .bk-card button[data-type]').length"),
        3,
      );
      assert.deepEqual(await pressed(), ["discovery-call"]);
      assert.match(await text(".ct-type-purpose"), /Free Discovery Meeting · 30 minutes · Free/);
      assert.match(await text(".ct-cal-meta"), /America\/New York/);
      assert.equal(await evaluate("!!document.querySelector('.ct-picker')"), false);
      assert.equal(await evaluate("!!document.querySelector('#brief')"), false);
      await shot("book-step1", "#booking");
    });

    await t.test("choosing a call reloads the booker and keeps the choice in the URL", async () => {
      await evaluate("document.querySelector('.bk-card button[data-type=technical-meeting]').click()");
      await waitFor("window.__calStub.inline.length === 2", "second booker");
      assert.equal(
        await evaluate("window.__calStub.inline[1].calLink"),
        "devtrel-team/technical-meeting",
      );
      assert.equal(await evaluate("document.querySelectorAll('.stub-booker').length"), 1);
      assert.deepEqual(await pressed(), ["technical-meeting"]);
      assert.equal(await evaluate("location.search"), "?type=technical-meeting");
      assert.equal(await evaluate("location.hash"), "#schedule");
      assert.match(await text(".ct-type-purpose"), /Technical Meeting · 60 minutes/);
    });

    await t.test("links can preselect the call and the service question", async () => {
      await open({ path: "/book-a-meeting?type=project-consultation&service=ai" });
      await waitFor("window.__calStub?.inline.length === 1", "booker");
      const first = await evaluate("JSON.parse(JSON.stringify(window.__calStub.inline[0]))");
      assert.equal(first.calLink, "devtrel-team/project-consultation");
      assert.equal(first.config.service, "AI Automation");
      assert.deepEqual(await pressed(), ["project-consultation"]);
      await open({ path: "/book-a-meeting?type=nonsense&service=nonsense" });
      await waitFor("window.__calStub?.inline.length === 1", "booker");
      const second = await evaluate("JSON.parse(JSON.stringify(window.__calStub.inline[0]))");
      assert.equal(second.calLink, "devtrel-team/discovery-call");
      assert.equal(second.config.service, undefined);
    });

    await t.test(
      "a confirmed booking shows date, time zone, Meet link and manage links",
      async () => {
        await open({ zone: "America/New_York" });
        await waitFor("window.__calStub?.inline.length", "booker");
        await emit("bookingSuccessfulV2", booked);
        await waitFor("document.querySelector('.ct-cal-result')", "confirmation");
        const panel = await text(".ct-cal-result");
        assert.match(panel, /You’re booked in\./);
        assert.match(panel, /Wednesday, March 10, 2027/);
        assert.match(panel, /10:00/);
        assert.match(panel, /America\/New York/);
        const links = await evaluate(
          "[...document.querySelectorAll('.ct-cal-result a')].map(a => [a.textContent, a.href])",
        );
        assert.deepEqual(links, [
          ["Join Google Meet", "https://meet.google.com/abc-defg-hij"],
          ["Reschedule", calOrigin + "/reschedule/e2e-booking-1"],
          ["Cancel booking", calOrigin + "/booking/e2e-booking-1?cancel=true"],
        ]);
        assert.equal(await evaluate("document.activeElement?.className"), "ct-cal-result");
        await shot("book-confirmed", ".ct-cal-result");
      },
    );

    await t.test("the same booking shows in another visitor time zone", async () => {
      await open({ zone: "Asia/Tokyo" });
      await waitFor("window.__calStub?.inline.length", "booker");
      await emit("bookingSuccessfulV2", booked);
      await waitFor("document.querySelector('.ct-cal-result')", "confirmation");
      const panel = await text(".ct-cal-result");
      assert.match(panel, /Thursday, March 11, 2027/);
      assert.match(panel, /12:00/);
      assert.match(panel, /Asia\/Tokyo/);
    });

    await t.test("unconfirmed, incomplete and link-less bookings are shown honestly", async () => {
      await open();
      await waitFor("window.__calStub?.inline.length", "booker");
      await emit("bookingSuccessfulV2", { ...booked, uid: "" });
      await emit("bookingSuccessfulV2", { ...booked, startTime: "not a date" });
      await sleep(300);
      assert.equal(await evaluate("!!document.querySelector('.ct-cal-result')"), false);
      await emit("bookingSuccessfulV2", { ...booked, status: "PENDING", videoCallUrl: "" });
      await waitFor("document.querySelector('.ct-cal-result')", "pending panel");
      const panel = await text(".ct-cal-result");
      assert.match(panel, /Booking requested\./);
      assert.doesNotMatch(panel, /booked in/);
      assert.match(panel, /meeting link is in your confirmation email/);
      await emit("bookingSuccessfulV2", { ...booked, videoCallUrl: "javascript:alert(1)" });
      await waitFor(
        "/You’re booked in/.test(document.querySelector('.ct-cal-result').innerText)",
        "update",
      );
      assert.equal(
        await evaluate("!!document.querySelector('.ct-cal-result a[href^=javascript]')"),
        false,
      );
    });

    await t.test("rescheduling and cancelling in the booker update the confirmation", async () => {
      await open();
      await waitFor("window.__calStub?.inline.length", "booker");
      await emit("bookingSuccessfulV2", booked);
      await emit("rescheduleBookingSuccessfulV2", {
        ...booked,
        uid: "e2e-booking-2",
        startTime: "2027-03-12T18:30:00.000Z",
        endTime: "2027-03-12T19:00:00.000Z",
        videoCallUrl: undefined,
      });
      await waitFor(
        "/Your meeting has moved/.test(document.querySelector('.ct-cal-result')?.innerText)",
        "moved",
      );
      assert.match(await text(".ct-cal-result"), /Friday, March 12, 2027/);
      assert.ok(
        await evaluate(
          `[...document.querySelectorAll('.ct-cal-result a')].some(a => a.href === "${calOrigin}/reschedule/e2e-booking-2")`,
        ),
      );
      await emit("bookingCancelled", {
        booking: { uid: "someone-else" },
        organizer: {},
        eventType: {},
      });
      await sleep(200);
      assert.match(await text(".ct-cal-result"), /Your meeting has moved/);
      await emit("bookingCancelled", {
        booking: { uid: "e2e-booking-2" },
        organizer: {},
        eventType: {},
      });
      await waitFor(
        "/booking is cancelled/.test(document.querySelector('.ct-cal-result').innerText)",
        "cancelled",
      );
      assert.equal(await evaluate("document.querySelectorAll('.ct-cal-result a').length"), 0);
    });

    for (const [name, as, trigger] of [
      ["the embed script cannot be downloaded", "fail"],
      ["the booker never becomes ready", "silent"],
      ["Cal.com reports the booking link failed", "ok", true],
    ]) {
      await t.test("falls back to the manual request picker when " + name, async () => {
        await open({ as });
        if (trigger) {
          await waitFor("window.__calStub?.inline.length", "booker");
          await emit("linkFailed", { code: "404", msg: "Not found", data: { url: "x" } });
        }
        await waitFor(
          "document.querySelector('.ct-picker input[name=call-day]')",
          "manual picker",
          9000,
        );
        assert.match(await text(".ct-cal-down"), /Online booking isn’t available/);
        assert.equal(await evaluate("!!document.querySelector('.ct-cal-frame')"), false);
      });
    }

    await t.test("a brief sent on Contact carries over to the booking page", async () => {
      mode = "ok";
      await page.send("Page.navigate", { url: origin + "/contact" });
      await waitFor(
        "document.readyState === 'complete' && document.querySelector('#brief form')",
        "contact page",
      );
      assert.equal(await evaluate("!!document.querySelector('.ct-cal-frame')"), false);
      assert.equal(
        await evaluate("document.querySelector('#book').getAttribute('href')"),
        "/book-a-meeting",
      );
      await evaluate(`(() => {
      const form = document.querySelector('#brief form');
      const set = (el, v) => {
        const proto = Object.getPrototypeOf(el);
        Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, v);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
      };
      set(form.querySelector('[name=name]'), 'Pat Example');
      set(form.querySelector('[name=email]'), 'pat@example.test');
      set(form.querySelector('[name=company]'), 'Example Co');
      form.querySelector('input[name=services][value=ai]').click();
      set(form.querySelector('[name=budget]'), '15k-50k');
      set(form.querySelector('[name=timeline]'), '1-3-months');
      set(form.querySelector('[name=project]'), 'Automate our inbound sales inquiries.');
    })()`);
      await evaluate("document.querySelector('#brief button[type=submit]').click()");
      await waitFor(
        "document.querySelector('#brief .success:not([hidden]) a.primary')",
        "brief sent",
      );
      assert.match(await text("#brief .success"), /Inquiry received/);
      const after = await evaluate(
        "[...document.querySelectorAll('#brief .success :is(a, button)')].map(b => b.textContent)",
      );
      assert.deepEqual(after, ["Book a meeting about this brief", "Write another brief"]);
      const db = new DatabaseSync(dbPath, { readOnly: true });
      try {
        const row = db.prepare("SELECT name, services, budget, call_at FROM inquiries").get();
        assert.deepEqual(
          { ...row },
          { name: "Pat Example", services: '["ai"]', budget: "15k-50k", call_at: "" },
        );
      } finally {
        db.close();
      }
      // The link carries no personal details; they travel in sessionStorage.
      const href = await evaluate("document.querySelector('#brief .success a.primary').href");
      assert.equal(href, origin + "/book-a-meeting?type=project-consultation#schedule");
      await evaluate("document.querySelector('#brief .success a.primary').click()");
      await waitFor(
        "location.pathname === '/book-a-meeting' && window.__calStub?.inline.length === 1",
        "booker after brief",
      );
      const first = await evaluate("JSON.parse(JSON.stringify(window.__calStub.inline[0]))");
      assert.equal(first.calLink, "devtrel-team/project-consultation");
      assert.deepEqual(first.config, {
        layout: "month_view",
        "metadata[source]": "website",
        name: "Pat Example",
        email: "pat@example.test",
        notes: "Automate our inbound sales inquiries.",
        company: "Example Co",
        service: "AI Automation",
        budget: "$15k–$50k",
        timeline: "In 1–3 months",
      });
      assert.match(await text(".ct-cal-prefilled"), /from your project brief/);
      await shot("book-prefilled", "#schedule");
      // The details are kept until a booking is made, then forgotten.
      await emit("bookingSuccessfulV2", booked);
      await waitFor("document.querySelector('.ct-cal-result')", "confirmation");
      assert.equal(await evaluate("sessionStorage.length"), 0);
    });

    for (const [label, width, height] of [
      ["mobile", 390, 844],
      ["tablet", 820, 1180],
      ["desktop", 1440, 900],
    ]) {
      await t.test(`${label} layout keeps the booker within the screen`, async () => {
        await open({ width, height });
        await waitFor("window.__calStub?.inline.length", "booker");
        await sleep(400);
        const layout = await evaluate(`(() => {
        const frame = document.querySelector('.ct-cal-frame').getBoundingClientRect();
        return { scroll: document.documentElement.scrollWidth, view: innerWidth,
          left: frame.left, right: frame.right, cta: !!document.querySelector('.dt-intro-actions .primary') };
      })()`);
        assert.ok(
          layout.scroll <= layout.view,
          `page overflows: ${layout.scroll} > ${layout.view}`,
        );
        assert.ok(layout.left >= 0 && layout.right <= layout.view, "booker overflows");
        assert.ok(layout.cta, "missing primary call to action");
        await shot(`book-${label}`);
        await evaluate("scrollTo(0, 0)");
        await shot(`intro-${label}`);
      });
    }
  },
);
