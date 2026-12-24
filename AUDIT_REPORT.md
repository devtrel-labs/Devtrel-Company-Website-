# Devtrel Website Audit & Customer Journey Analysis

**Audit date:** 23 December 2026
**Codebase:** `Devtrel/` (Next.js 16.5.1, React 19.3.1, TypeScript 5.9.3), git HEAD `929285a` plus uncommitted style edits in 15 files under `src/`
**Scope:** every public route (`/`, `/services`, `/solutions`, `/about`, `/contact`, `/book-a-meeting`, `/privacy`, `/terms`, 404), both API routes, the Cal.com integration, content files, build output and hosting adapter.
**Status:** findings only. No production code, integrations or data were changed.

---

## How to read this report

Every finding carries one of three evidence labels:

| Label | Meaning |
|---|---|
| **Verified** | Reproduced in a real browser or with a real request against a production build of this code. |
| **Code** | Confirmed by reading the source; not exercised in a browser. |
| **Verify** | A likely problem that depends on something outside the repository (Cal.com account settings, hosting, the team's real location). It needs the owner to check it. |

**How testing was done.** The production build ran locally (`next build` into a throwaway folder, then `next start`). Headless Google Chrome (installed on this machine) was driven over the DevTools protocol, the same approach as the repo's own `tests/booking.e2e.mjs`, so no new dependencies were added. The inquiry API wrote to a scratch database outside the project. **No Cal.com booking was submitted and no emails were sent.** The Cal.com calendar was only opened and viewed.

**Screenshots** are in [`audit/screenshots/`](audit/screenshots/):
- `pages/` holds 63 above-the-fold captures (9 pages × 7 viewports), named `<page>-<viewport>.jpg`.
- `scroll/` holds captures at 20/40/60/80/97 % scroll depth for the main pages at 1440 px and 390 px.
- `interactions/` holds the menus, brief dialog, Cal.com popup, inline booker, demo dialog and keyboard focus.

The test machine's time zone is Asia/Karachi, so Cal.com times in the screenshots appear in that zone.

---

## A. Executive Summary

### Overall condition

The site is **technically well built and visually distinctive**. In the browser sweep (63 page × viewport runs) there was no horizontal overflow, no broken image, no failed request and no console error, apart from the intentional 404. TypeScript compiles cleanly, the production build succeeds, all 17 unit tests pass, the dependency tree has 0 known vulnerabilities, and the form and webhook handlers are defensive. The art direction (black and golden yellow, 3D product renders, a confident type scale) does not look like a template.

The weaknesses are **not in the engineering. They are in the business layer around it.** Today a US buyer who lands on the site cannot find out who Devtrel is, where it is, who works there or how to email anyone. If they do send a project brief, nobody is notified that it arrived.

### Most important problems

1. **Project briefs go nowhere a human will see** *(Verified + Code)*. Briefs are written to a SQLite/D1 table and nothing else: no email to the team, no Slack or CRM hook, no admin screen, no confirmation email to the visitor. Meanwhile the page promises "We read every brief and reply by email within one business day."
2. **No company identity or direct contact** *(Code)*. Email, phone, WhatsApp and LinkedIn in `src/content/site.ts` are all empty, so the site shows none of them. The team list is empty, so the About page has no people. No address, country, legal entity details or founder appears anywhere. For a US buyer evaluating an overseas vendor, this is the biggest reason to leave.
3. **No proof of work** *(Code)*. There are no case studies, portfolio, testimonials, team bios or public code. The site says plainly, in four places, that it is "a new studio running our first pilot projects." That honesty is right, but nothing yet replaces the missing evidence.
4. **Cal.com availability contradicts the website** *(Verified, Verify the intent)*. The live booker offers every day, including Christmas Day, Saturdays, Sundays and New Year's Day. The website says calls run Monday–Friday, 9:00–18:00 Chicago time.
5. **SEO foundation is unfinished** *(Verified)*. The sitemap and robots.txt point at a temporary `*.chatgpt.site` host. There are no canonical tags, no social share image, no structured data, and no individual service pages to rank.
6. **The home page is very heavy and long** *(Verified)*: about 30–32 screens tall at every viewport, and 10.8 MB (mobile) to 13 MB (desktop) transferred after a full scroll, mostly from a 121-frame footer animation.

### Biggest conversion opportunities

- Send every brief and booking to a person's inbox, and send the visitor a confirmation.
- Add a real "Who we are" layer: named founders/engineers with photos and LinkedIn, the country and time zone the team works from, a company email, and the legal entity name.
- Use **one** booking destination and one primary CTA label across the site. Today "Book a meeting" goes to `/book-a-meeting` (popup cards) and "Book a consultation" goes to `/contact#book` (inline booker).
- Put a booking CTA and a one-line positioning statement in the home hero ("Software engineering for US small and mid-sized businesses…").
- Turn the six solution blueprints into real pilot case studies as soon as clients agree, and make the four service lines into four real, indexable pages.

### General recommendation

Do **not** redesign. The visual system works. Spend the next effort on content, trust and lead handling, which are cheap to add and are what decide whether a US prospect books a call.

---

## B. Website Audit Scorecard

| Category | Score | Evidence summary |
|---|---|---|
| UI/UX Design | **8/10** | Distinctive, consistent brand system across all pages. Strong type hierarchy and good contrast (muted ink `#565650` on paper is about 7:1). Deductions: the off-topic running-app demo, home FAQ answers hidden behind a click, two stacked footers on the home page, and a very long scroll-driven home page. |
| Website Structure | **6/10** | Clear five-page architecture with working legacy redirects. Missing: individual service pages, case studies, a team/company page with real people, and pricing/engagement detail. Two parallel booking pages. |
| Navigation | **7/10** | The header, the full menu (18 links) and the footer directory all work. Escape closes the menu, and a skip link and visible focus rings are present (Verified). The header hides on scroll-down and comes back on scroll-up. Deductions: duplicate "Book a meeting" / "Book a consultation" entries, and the home page's second footer has only two links. |
| Responsive Design | **9/10** | 63/63 runs at 375–1920 px had no horizontal overflow and no layout breakage (Verified). The Cal.com popup and inline booker fit the 390 px screen. Minor: some tap targets under 24 px (nav links are 22 px tall). |
| Customer Journey | **5/10** | Easy to understand what Devtrel does by the second screen. Hard to learn who Devtrel is, and briefs have no follow-up path. |
| Booking Workflow | **6/10** | The Cal.com integration is careful: prefill from the brief, confirmation panel, reschedule/cancel links, fallback picker (Verified with the real embed). Deductions: availability mismatch, a popup with no timeout fallback (39 s spinner on one cold desktop load), two different booking UIs, and the "free consultation" label covers paid-looking 60-minute meetings. |
| Conversion Optimization | **5/10** | Plenty of CTAs, but they point to three different flows (popup, inline booker, brief dialog). There is no booking CTA in the hero, no analytics to measure anything, and no lead notification. |
| Content Quality | **7/10** | Clear, plain, business-oriented writing that avoids hype. Deductions: generic tagline, repeated "new studio" disclaimers, no pricing signals, and the policies lack basic legal content. |
| Trust & Credibility | **3/10** | No people, no contact details, no location, no work samples, no testimonials, no company registration details. Honest disclaimers are a strength, but they highlight the gap. |
| SEO | **3/10** | One H1 per page and descriptive titles/descriptions. But the sitemap host is a temporary domain, and there are no canonicals, no `og:image`, no JSON-LD, only one services URL, temporary (307) redirects, and a 404 page without `noindex` that reuses the home title. |
| Performance | **5/10** | Framework JS is reasonable (~460–530 KB uncompressed first load). But the home page reaches 10.8–13 MB after scrolling, and throttled mobile lab runs show a home LCP of about 3.0 s with about 1.26 s of blocking time, and about 2.4 s of blocking time on `/services`. CLS is near 0. |
| Technical Quality | **8/10** | Clean types, idempotent inserts, constant-time HMAC check, careful embed loader, tests for the API, webhook and booking UI. Deductions: README drift and a dead privacy dialog. |
| Security | **7/10** | Strong input validation, an Origin check, a honeypot, a webhook signature, no secrets in the repo, 0 vulnerable dependencies. Deductions: no rate limiting, no Origin check when the header is absent, and no security headers from the Next server. |

---

## C. Detailed Issues Register

Severity: **Critical** (serious business-impacting or functional failure), **High** (hurts conversions or usability), **Medium** (noticeable), **Low** (polish). Priority: **P1** = before or at launch, **P2** = within the next sprint, **P3** = scheduled improvement.

### Critical

#### C-01 · Lead handling · Project briefs are stored but nobody is told
- **Page/component:** brief form on `/contact#brief` and the brief dialog on Home and Services. Code: `src/lib/inquiries.js`, `src/lib/inquiry-store.ts`, `server/index.js`.
- **Description:** A successful submission runs one `INSERT` into the `inquiries` table and returns `{ok:true}`. There is no email, webhook, Slack, CRM sync or admin view, and no confirmation email to the visitor. On the hosted build the data sits in a D1 database, and on Node in `.data/inquiries.sqlite`. Someone has to remember to query it.
- **Evidence:** *Verified.* A browser submission showed "Inquiry received. Your brief is in our project inbox." and the row appeared only in the database. *Code.* A search for mail or notification libraries and outbound webhooks (`nodemailer|resend|sendgrid|postmark|smtp|mailgun`) returned nothing in `src/` or `server/`.
- **Business impact:** Leads can sit unanswered for days, which breaks the "one business day" promise and loses deals. The visitor has no record of what they sent.
- **Recommendation:** After a successful insert, send (a) a notification to a team inbox and (b) a confirmation to the submitter with a summary of the brief and the next steps. A transactional email API on the Worker, or a signed webhook into Slack or a CRM, is enough. Keep the database as the system of record. Add a simple alert if sending fails.
- **Priority:** P1

#### C-02 · Trust · No way to identify or directly contact the company
- **Page/component:** `/contact`, `/about`, footer, `/privacy`. Code: `src/content/site.ts` (`channels` are all `""`), `src/content/team.ts` (`team = []`).
- **Description:** The Contact page shows no email, phone or LinkedIn, so the "Contact us directly" option and section are hidden. The About page shows no people. The site never states the company's country, city, legal entity name, registration or founding year. The privacy notice tells people to use the contact form for privacy requests, which gives them no address to write to.
- **Evidence:** *Code.* The empty values are in `site.ts` lines 35–40 and `team.ts` line 23. *Verified.* The rendered `/contact` HTML has no `mailto:` or `tel:` link, and the footer has none either (screenshot `scroll/home-d1440-06-at97.jpg`).
- **Business impact:** US buyers hiring offshore look first for who is behind the company and whether they can reach a human. A site with no names, no email and no location reads as a risk, however polished it looks.
- **Recommendation:** Fill in `site.channels` with at least a company email on the company domain and a LinkedIn company page. Add 2–4 real team entries (name, role, photo, short bio, LinkedIn). Add a footer line with the legal entity name, country and a business email. State where the team works from and its US working-hours overlap. Do **not** invent people or credentials.
- **Priority:** P1

### High

#### H-01 · Booking · Cal.com availability contradicts the site's stated hours
- **Page/component:** inline booker on `/contact#book`; popups on `/book-a-meeting` and Home.
- **Description:** The live Discovery Call booker offered **every** date from 24 Dec 2026 through 9 Jan 2027, including Fri 25 Dec, Sat/Sun 26–27 Dec and 1 Jan. Meanwhile `site.ts` and the Contact "Time zone coverage" section say calls run Monday–Friday, 09:00–18:00 America/Chicago.
- **Evidence:** *Verified.* Screenshots `interactions/contact-booker-d1440-b.jpg` and `booking-popup-m390-loaded.jpg`. *Verify:* whether the weekend and holiday availability is intended.
- **Business impact:** Prospects can book slots nobody will staff, leading to no-shows on Devtrel's side at the very first contact.
- **Recommendation:** In Cal.com, set an availability schedule matching the real team hours, add a date override for US holidays, and set the buffer and minimum notice described in the README. Keep `site.studio` identical to it, or remove the hand-written hours from the site and let Cal.com be the only source.
- **Priority:** P1

#### H-02 · Trust · No portfolio, case studies or testimonials
- **Page/component:** `/solutions`, `/about`, Home "Studio" section.
- **Description:** All six solutions are labelled "Blueprint" and the page says they are "illustrative designs, not client results." The About and Contact FAQs both answer "Has Devtrel delivered client work yet?" with "We're a new studio running our first pilot projects." There are no team credentials, logos, testimonials, GitHub or technical writing.
- **Evidence:** *Code.* `src/content/solutions.ts` (every entry `kind: "blueprint"`); `about/page.tsx` lines 113–123; `content/faq.ts` lines 17–20; `Studio.tsx` line 28.
- **Business impact:** Credible US-facing agencies lead with outcomes and named work. Here a buyer has to trust the brand on design alone.
- **Recommendation (no fabrication):**
  1. Publish pilot case studies as soon as clients approve, even anonymized ("US home-services company, 12 staff") with real before/after numbers. The `kind: "case-study"` switch already exists.
  2. Show the team's prior work, clearly attributed as individual experience (the README already insists on this distinction).
  3. Add verifiable signals you actually have: open-source repositories, a technical blog, talks, or certifications people really hold.
  4. Say "new studio" once, framed as a benefit ("senior attention, small pilots, fixed fees"), instead of four times as a disclaimer.
- **Priority:** P1–P2

#### H-03 · Conversion · Two booking destinations and mixed CTA labels
- **Page/component:** `Header.tsx` (Book a meeting → `/book-a-meeting`); `Book.tsx`, `Footer.tsx` and the Services page (Book a consultation → `/contact#book`); service CTAs (Plan a project / Automate a workflow / … → brief **dialog**); `links.ts` "Connect" lists both "Book a meeting" and "Book a consultation."
- **Description:** A visitor meets three flows: (1) `/book-a-meeting` cards that open a Cal.com popup, (2) `/contact` with a radio selector and an inline Cal.com booker, and (3) a project-brief dialog. The Contact page heading says "Book a free consultation", but its selector also offers Project Consultation (60 min) and Technical Meeting (60–240 min), which are not marked free.
- **Evidence:** *Verified* by clicking every flow (screenshots `interactions/booking-cards-*`, `contact-booker-*`, `brief-dialog-d1440.jpg`).
- **Business impact:** Choice overload at the moment of commitment, and two analytics funnels to compare once analytics exists.
- **Recommendation:** Pick one canonical booking page and point every booking CTA at it with one label (for example "Book a free call"). Keep the brief as the clearly secondary path ("Prefer to write? Send a brief"). Make the meeting cards explain who each one is for ("First conversation — start here"), and clarify whether the 60-minute meetings are free.
- **Priority:** P1

#### H-04 · Booking · Cal.com popup has no timeout fallback; cold loads are slow
- **Page/component:** `src/components/booking/CalBookingPopup.tsx`; `CalBooking.tsx` (inline booker, 15 s timeout).
- **Description:** The popup only falls back when `embed.js` fails to download. If the script loads but the booking iframe stalls, the visitor sees a spinner with no alternative. In testing, two cold-profile desktop runs still showed the spinner after 6 s and after 21 s, and a third rendered after **39 s**. Warm runs opened in about 2.6 s. The inline booker became ready after **13.7 s** on a cold load, just under its 15 s fallback threshold.
- **Evidence:** *Verified* on this audit's connection (screenshots `interactions/booking-popup-d1440.jpg` and `booking-popup-d1440-loaded.jpg`). *Verify* from a US connection and a normal (non-headless) browser.
- **Business impact:** Visitors who click "Book" and wait leave at the moment of highest intent.
- **Recommendation:** Give the popup the same timeout as the inline booker. After about 8–10 s, show "Still loading — open the booking page" linking to `event.url`. Preconnect to `app.cal.com` and `cal.com` on booking pages. Consider making the dedicated booking page the inline booker only, which also resolves H-03.
- **Priority:** P1

#### H-05 · First impression · The hero doesn't say who Devtrel serves, and has no booking CTA
- **Page/component:** `src/components/Hero.tsx`.
- **Description:** The H1 is the "Devtrel" wordmark image and the tagline is "Development without limits." The supporting line ("We build websites, apps and AI automation, protect them and help them grow.") is clear but small. The only hero action is the anchor "Build, protect, grow." Booking appears only in the header button and in a section about 30 screens down.
- **Evidence:** *Verified* (`pages/home-d1440.jpg`, `pages/home-m375.jpg`); `page.tsx` places `BookingSection` last.
- **Business impact:** Visitors need to see within 5 seconds what you do, for whom, and what to do next. Today that takes a scroll and some inference, and the hero leaves out the target market and the working model.
- **Recommendation:** Keep the wordmark art, but make the H1 (or a visually prominent line) a positioning statement, for example "Software engineering partner for growing US businesses." Add a primary "Book a free call" button and a secondary "See services" link in the hero. Add a one-line proof bar under it once proof exists.
- **Priority:** P1

#### H-06 · Performance · Home page is about 30 screens and up to 13 MB
- **Page/component:** Home (`Hero`, `Services`, `Process`, `Handoff`, `FAQ`, `Footer` with `motion/footer.ts`).
- **Description:** Measured page height is 25,817–33,513 px (about 30–32 viewport heights at every size). Bytes transferred are about 1.7 MB at load and **10.8 MB (mobile) / 13.1 MB (desktop) after a full scroll**. The footer "gold knot" alone streams 60 of 121 frames on desktop (`public/gold/frames/`, 14 MB on disk). Throttled mobile lab run (4× CPU, 1.6 Mbps): home LCP 3.0 s with about 1.26 s of blocking time; `/services` LCP 3.3 s with about 2.4 s of blocking time; `/contact` LCP 1.7 s. With `prefers-reduced-motion` the home page drops to 16,889 px, so about 10,500 px is scroll choreography.
- **Evidence:** *Verified* (sweep data; values are lab measurements from Chrome performance APIs, **not** Lighthouse and **not** field data).
- **Business impact:** Mobile visitors on cellular data pay the most, and the booking section sits at the very end. Long pinned scrolls also delay the decision-making content.
- **Recommendation:** Replace the footer frame sequence with a short video (AV1/WebM, a few hundred KB) or a single still on mobile and `saveData`. Shorten the pinned scroll distances. Move a compact booking strip up (after Pillars or Services). Re-measure with Lighthouse and with real-user data once analytics exists.
- **Priority:** P2

#### H-07 · SEO · Sitemap and robots point at a temporary host; no canonicals or share image
- **Page/component:** `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/layout.tsx`, `components/agency/Book.tsx` (`meta()`).
- **Description:** Without `NEXT_PUBLIC_SITE_URL` (not set in `.env.example` or `.env.local`), both files fall back to `https://devtrels-apex.chicfennel5.chatgpt.site`. No `metadataBase`, `alternates.canonical`, `og:url` or `og:image` is set, so shared links show no image. There is no JSON-LD. The 404 page reuses the home title and has no `noindex`.
- **Evidence:** *Verified* in the built `robots.txt`, `sitemap.xml` and every page's `<head>`.
- **Business impact:** If production uses a custom domain, search engines get a sitemap for another host. LinkedIn, Slack and email shares look unfinished, and LinkedIn is the main channel for B2B sharing.
- **Recommendation:** Set the production origin once (`NEXT_PUBLIC_SITE_URL` plus `metadataBase`), add per-page canonicals, a 1200×630 brand `og:image`, and Organization + WebSite + Service JSON-LD built only from facts. Give the 404 its own title and `robots: { index: false }`.
- **Priority:** P1

#### H-08 · SEO / structure · No individual service pages
- **Page/component:** `/services` (all four lines are fragments `#service-web`, `#service-ai`, …); `src/lib/redirects.js`.
- **Description:** Four service lines share a single URL. The legacy URLs `/services/ai-automation`, `/services/seo` and the others now redirect (307) to fragments, which removed pages that could rank.
- **Evidence:** *Verified:* `curl /services/seo` returns 307 to `/services#service-growth`.
- **Business impact:** The site can't target queries like "AI automation agency," "SOC 2 readiness consultant" or "React Native app development company" with a page that answers them.
- **Recommendation:** Build `/services/web-mobile-development`, `/services/ai-automation`, `/services/cybersecurity-compliance` and `/services/seo-digital-growth`. Each should carry the existing summary, includes, stack and deliverables, plus FAQs, a relevant blueprint or case study, and a booking CTA. Keep `/services` as the overview. Change the legacy redirects to point at the new pages.
- **Priority:** P2

#### H-09 · Measurement · No analytics or conversion tracking
- **Page/component:** whole site.
- **Description:** There is no analytics script and no event tracking for CTA clicks, brief submissions or Cal.com bookings. The embed events (`bookingSuccessfulV2`, etc.) are already captured in `CalBooking.tsx`, but only for the UI.
- **Evidence:** *Code:* no `gtag`, GTM, Plausible, PostHog, Clarity or similar anywhere. *Verified:* the only third-party host contacted was `app.cal.com`.
- **Business impact:** You can't tell where visitors drop off, which CTA works, or which traffic source books calls.
- **Recommendation:** Add a privacy-friendly analytics tool, define 5–6 conversion events (booking opened, booking completed, brief started, brief sent, service page viewed), add UTM capture to the brief, and update the privacy notice to match.
- **Priority:** P2

#### H-10 · Legal / trust · Privacy notice and terms are too thin for US and EU clients
- **Page/component:** `src/components/agency/Policy.tsx`, `/terms` metadata.
- **Description:** Neither page names the legal entity's address or a contact email, a retention period, a list of processors (hosting, Cal.com, Google), cookie or analytics use, or user rights (CCPA/CPRA, GDPR). The terms have no governing law, liability or IP clauses. The terms meta description mentions "technical articles," which don't exist.
- **Evidence:** *Code* (Policy.tsx lines 15–60; `terms/page.tsx` line 5).
- **Business impact:** Procurement and security reviewers at US companies check these pages, and Devtrel sells security and compliance work.
- **Recommendation:** Have counsel draft proper policies. At minimum, name the controller, give a privacy email, list processors and retention, and describe rights requests. Fix the terms description.
- **Priority:** P2

### Medium

#### M-01 · Security · Inquiry API has no rate limiting and skips the Origin check when the header is absent
- **Component:** `src/lib/inquiries.js` lines 74–76; `api/inquiries/route.ts`; `server/index.js`.
- **Evidence:** *Verified.* Cross-origin POST → 403 (good). A POST with **no** `Origin` header → 200. 25 scripted submissions in a row → **25/25 accepted**. The honeypot correctly rejects filled `website`. Budget and timeline are `required` in the UI but optional on the server; the comment explains this is for cached forms.
- **Impact:** A trivial script can fill the leads table. Once C-01 is fixed, it would also flood the notification inbox.
- **Recommendation:** Add per-IP rate limiting at the edge (WAF rule or a Worker KV/Durable Object counter), consider Cloudflare Turnstile on the form, and reject requests that have neither `Origin` nor `Sec-Fetch-Site: same-origin`.
- **Priority:** P1 (do it together with C-01)

#### M-02 · Security · No security headers from the Next.js server
- **Evidence:** *Verified:* the `/` response headers contain no `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` or `Permissions-Policy`. *Verify:* the hosted Worker (`server/index.js`) adds none either, so check the live domain.
- **Impact:** Low direct risk on a mostly static site, but security-literate buyers check these, and a security vendor is held to a higher bar.
- **Recommendation:** Add `headers()` in `next.config.mjs` and set the same headers in the Worker. The CSP must allow `app.cal.com`/`cal.com` frames and scripts.
- **Priority:** P2

#### M-03 · UI/content · "Try the app" opens an unrelated running-tracker demo
- **Component:** `Services.tsx` (`phone-demo`, "TRY THE APP" ring), `dialogs/RunningDemo.tsx`.
- **Evidence:** *Verified:* the dialog shows "Morning run — 5.02 km — pace by kilometre" with a stock-style runner photo (`interactions/run-demo-d1440.jpg`).
- **Impact:** It looks like leftover template content and doesn't show anything relevant to a business buyer. The ring label also suggests a real Devtrel app.
- **Recommendation:** Replace it with a business demo that matches the copy (for example the booking or field-job flow already used in `ServiceLab`), or remove the trigger.
- **Priority:** P2

#### M-04 · UX · Home FAQ hides answers behind a click
- **Component:** `chapters/FAQ.tsx` and `faq-motion.ts`.
- **Evidence:** *Verified:* the first answer has `opacity: 0` until "Show answer" is pressed, and questions advance one at a time (`scroll/home-d1440-05-at80.jpg`). The question strings also have no `?`; it is added by a decorative span.
- **Impact:** Objection handling ("How much will it cost?", "Can we keep our tools?") becomes a quiz. Search engines and AI answer engines also see answers that start hidden.
- **Recommendation:** Show answers by default (keep the animation), or use the accessible `<details>` pattern the inner pages already use. Add FAQPage JSON-LD.
- **Priority:** P2

#### M-05 · Booking/content · Time zone messaging needs to match the team's real location
- **Component:** `site.ts` (`studio.timeZone: "America/Chicago"`, regions list), `contact/Coverage.tsx`.
- **Description:** The coverage table lists "US East" as the only US row, with no Central, Mountain or Pacific, even though US buyers are the target. The site states Chicago hours, but nothing says where the team actually works.
- **Evidence:** *Code;* *Verified* rendering (`scroll/contact-d1440-04-at60.jpg`). *Verify:* the team's real location and hours.
- **Impact:** West-coast buyers can't see their overlap. If the team is not in Chicago, stating Chicago hours without explanation can feel misleading once discovered.
- **Recommendation:** Add US Central and US Pacific rows (or put the US rows first), state the team's base plainly ("Engineering team in X; we hold calls 9–6 Central"), and keep it in sync with Cal.com.
- **Priority:** P2

#### M-06 · Content · Engagement models give no sense of price or duration
- **Component:** `content/services.ts` (`engagements`), `/services#engagement`.
- **Description:** The page has four models but no typical duration, starting price or team size. The brief asks for a budget, but the site never says what a discovery sprint usually costs or takes.
- **Impact:** Buyers can't tell whether they're in the right range before booking, which also means less-qualified calls.
- **Recommendation:** Add honest, real ranges ("Discovery sprint: typically 1–2 weeks, fixed fee from $X") once they're decided. Even "projects typically start at $X" filters leads well.
- **Priority:** P2

#### M-07 · SEO · Retired URLs use temporary (307) redirects
- **Component:** `src/lib/redirects.js` (`permanent: false`), `server/index.js` (`Response.redirect(..., 307)`).
- **Evidence:** *Verified:* `/work`, `/faq`, `/services/seo` and `/work.html` → 307.
- **Recommendation:** Use 308/301 for URLs that are permanently gone, after H-08 decides their final targets.
- **Priority:** P3

#### M-08 · UI · Home page has two stacked footers and neither has contact details
- **Component:** `Footer.tsx` (`.utilities` with only Solutions and Contact) followed by `agency/Directory.tsx`.
- **Evidence:** *Verified* (`scroll/home-d1440-06-at97.jpg`).
- **Recommendation:** Merge them into one footer with the directory, a company email, LinkedIn, location/legal line and the policies. Keep the "What are you building?" closer.
- **Priority:** P3

#### M-09 · Conversion · Service CTAs open a brief, never a call
- **Component:** `app/services/Offerings.tsx` and `components/Services.tsx` (`data-open="brief"` on every service CTA).
- **Description:** "Plan a web or app project," "Automate a workflow" and the others all open the long brief form (name, email, services, budget, timeline, overview). Only the engagement section and the page end link to booking.
- **Recommendation:** Make the service CTA offer both options ("Book a call about AI automation", with the service prefilled through Cal.com's `service` field, which `CalBooking.prefill` already supports, or "send a brief").
- **Priority:** P2

#### M-10 · Content · Repeated "new studio" disclaimers
- **Evidence:** *Code:* `Studio.tsx`, `chapters/FAQ.tsx` (first question), `about/page.tsx` (FAQ), `content/faq.ts`. That is four separate places.
- **Recommendation:** Keep one clear, confident statement (About page), and pair it with what replaces history: named seniors, fixed-fee pilots, written scope, code ownership.
- **Priority:** P2

#### M-11 · Documentation · README and code disagree
- **Evidence:** *Code.* The README lists four Cal.com event types with slugs `technical-consultation`, `project-discussion` and `client-meeting`, but `content/booking.ts` uses three: `discovery-call`, `project-consultation`, `technical-meeting`. The README says studio hours default to UTC; the code says `America/Chicago`.
- **Impact:** Whoever sets up Cal.com next may create event types the site doesn't link to.
- **Recommendation:** Update the README tables to match `booking.ts` and `site.ts`.
- **Priority:** P3

### Low

| ID | Category | Component | Finding (evidence) | Recommendation | Priority |
|---|---|---|---|---|---|
| L-01 | Accessibility | Header nav, services tabs | Tap targets under 24 px: main nav links are 22 px tall, the services tab "AI" is 17 px wide (*Verified* sweep). | Add vertical padding / min-width 24–44 px. | P3 |
| L-02 | UX | Hero `.sound` toggle, `public/motion/score.mp3` | Ambient soundtrack toggle on a B2B site (off by default, loads only on demand, *Code*). | Consider removing it; it adds little for buyers. | P3 |
| L-03 | Performance | `solutions/page.tsx` L68, `about/page.tsx` L30, `not-found.tsx` L27, `Policy.tsx` L78 | `<img>` without width/height. Measured CLS is about 0.001, so the impact is minimal (*Verified*). | Add dimensions for safety. | P3 |
| L-04 | UX | `motion/navigation.ts` | The header hides on scroll-down (returns on scroll-up, *Verified*), so there is no persistent CTA through a 30-screen page. | Consider a compact sticky "Book a call" pill on mobile. | P3 |
| L-05 | Code hygiene | `dialogs/ProjectDialogs.tsx` L76–94 | `<dialog id="privacy">` is never opened (no `data-open="privacy"` anywhere, *Code*). | Remove it. | P3 |
| L-06 | Brand | Site and Cal.com | "Devtrel," "DevTrel Technologies" and "Devtrel Team" (Cal.com) are used interchangeably (*Code*/*Verified*). | Pick one public name and one legal name, and use them consistently. | P3 |
| L-07 | Maintenance | `package.json` | Patch updates available: next 16.5.3, esbuild 0.28.2, prettier 3.10.3 (`npm outdated`). | Update in a routine maintenance pass. | P3 |
| L-08 | Content | `Directory.tsx` | "© 2026" is hard-coded. | Use the current year, or "2026–present". | P3 |

---

## D. Customer Journey Findings

Persona: owner of a 20-person US services business who has never heard of Devtrel, arriving from a LinkedIn link on a phone, then revisiting on a laptop.

| Stage | What happens (tested) | Works | Confusing / missing | Drop-off risk |
|---|---|---|---|---|
| **1. First impression** | Giant "Devtrel" wordmark, "Development without limits," the line "We build websites, apps and AI automation…", "Scroll to explore," and a sound toggle. The header shows "Book a meeting." | Premium, memorable look; the header CTA is obvious on all viewports. | It doesn't say who it's for, where the team is, or why to choose Devtrel. No hero CTA besides an anchor. The shared link preview has no image. | **Medium–High.** "Nice design, but who are these people?" |
| **2. Service discovery** | Pillars (Build/Protect/Grow) → pinned Services chapters → Process → Handoff → Quality demo. `/services` has a planning guide, four detailed service lines with stack and deliverables, and engagement models. | Plain business language, clear deliverables, an honest "sample data" label, a good stack list. | Services live on one URL, so there's nothing specific to share. No pricing or duration signals. The running-app demo is off topic. | **Medium.** Interested buyers get the information they need here. |
| **3. Trust & credibility** | `/about`: mission, promise, principles, then "We're a new studio running our first pilot projects." `/solutions`: six blueprints marked "not client results." | Honest, specific commitments (written scope, you own the code). | **No people, no email, no location, no company details, no reviews, no work.** | **High: the main drop-off point.** |
| **4. Consultation** | Header → `/book-a-meeting` cards → Cal.com popup (opens; slow on cold desktop loads). Or "Book a consultation" → `/contact#book` → inline booker (works with real availability, prefill and confirmation). | Times shown in the visitor's zone, Google Meet stated, reschedule/cancel explained, fallback picker. | Two booking UIs. "Free consultation" wording over 60-minute meeting types. Weekend/holiday slots. No timeout on the popup. | **Medium.** |
| **5. Lead conversion** | Booking: Cal.com emails confirmation and invite; the inline booker shows a confirmation panel with Meet link and manage links (*Verified* with the repo's e2e stub; real emails not tested). Brief: "Inquiry received" message. | A clear on-page confirmation for both paths. | **The brief notifies no one and sends no confirmation (C-01).** No "what happens next" timeline (for example "within 24 h you'll get… ; on the call we'll…"). Popup bookings show nothing on the page after closing. | **High for brief senders.** |

**Missing steps a US buyer expects:** a named person they'll meet ("You'll talk to [Name], Lead Engineer"), what to prepare for the call, NDA availability (answered only in the Contact FAQ), and a typical timeline from call to proposal.

---

## E. Missing Features & Content

| Missing element | Why it matters |
|---|---|
| Team section with real people (`team.ts` is empty) | Buyers hire people. It's also the cheapest credibility you can add. |
| Company email, LinkedIn, location, legal entity line | Basic legitimacy check; procurement needs it; privacy law expects a contact. |
| Lead notification + submitter confirmation email | Without it, leads are lost (C-01). |
| Case studies / portfolio (even 1–2 pilots, anonymized with permission) | The strongest conversion lever for an agency. |
| Individual service pages | SEO and shareable, focused sales pages. |
| Pricing or engagement ranges | Qualifies leads and builds transparency. |
| "How we communicate" (tools, cadence, overlap hours, reporting) | The top concern when hiring an offshore team. |
| Post-launch support / maintenance terms (SLA ranges) | Mentioned only in passing in the FAQ. |
| Analytics and conversion events | You can't improve what you don't measure. |
| `og:image`, canonicals, JSON-LD, correct sitemap host | Search and social presence. |
| Complete privacy notice and terms | Required for US/EU buyers' vendor reviews. |
| Blog or insights (optional, later) | Shows expertise and targets long-tail searches. Only start if it can be kept up. |

---

## F. Responsive Testing Results

Method: each page loaded at each viewport, scrolled through in steps so scroll scenes and lazy content run, then checked for elements extending beyond the viewport (excluding clipped containers), page width vs. viewport, console errors and failed requests. *All Verified.*

| Page | 375×812 | 390×844 | 430×932 | 768×1024 | 1366×768 | 1440×900 | 1920×1080 |
|---|---|---|---|---|---|---|---|
| Home | ✅ (25,817 px) | ✅ | ✅ | ✅ (32,499 px) | ✅ | ✅ | ✅ (33,513 px) |
| Services | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Solutions | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| About | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Contact | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Book a meeting | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Privacy | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Terms | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| 404 | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

✅ = no horizontal overflow, no overlapping or broken layout seen in captures, no console errors or failed requests.

**Booking UI on mobile (390 px):** the Cal.com popup fills the screen with a visible close button; the inline booker iframe is 344×1939 px and fits within the page width (`interactions/booking-popup-m390-loaded.jpg`, `contact-booker-m390.jpg`).

**Mobile menu:** opens to a full four-column directory (18 links) and closes with Escape (`interactions/menu-open-m390.jpg`).

**Notes:** some tap targets are under 24 px (L-01). Page length is the main mobile problem (H-06), not layout.

**Not tested:** real iOS Safari and Android Chrome devices (emulated viewports only), landscape orientation, and browser zoom at 200 %.

---

## G. Technical Testing Results

### Passed
| Test | Result |
|---|---|
| `tsc --noEmit` | ✅ 0 errors |
| `npm test` (17 unit tests: inquiries, bookings webhook, redirects, time slots) | ✅ 17/17 |
| `next build` (production) | ✅ 13 routes; static pages prerendered |
| `npm audit` | ✅ 0 vulnerabilities |
| Route status: all 8 pages 200, unknown path 404, legacy paths redirect | ✅ |
| Console errors / failed requests across 63 page × viewport runs | ✅ none (except the intended 404) |
| Horizontal overflow across 63 runs | ✅ none |
| Mobile and desktop menu open / Escape close | ✅ |
| Brief dialog opens from a service CTA with the service preselected | ✅ |
| Empty brief blocked by validation (name, email, budget, timeline, project) | ✅ |
| Brief submits and shows confirmation (scratch DB) | ✅ |
| Brief dialog closes with Escape | ✅ |
| API: cross-origin POST rejected (403), bad email 400, honeypot 400, GET 405 | ✅ |
| Webhook without configured secret refuses (503) | ✅ |
| Cal.com inline booker loads real availability (desktop and mobile) | ✅ (13.7 s cold / 3.0 s warm) |
| Cal.com popup opens from booking cards (mobile) | ✅ (2.6 s warm) |
| Keyboard: skip link first; visible focus on the first 8 stops | ✅ |
| Secrets scan of tracked files and `dist/` | ✅ none found; `.env.local` is gitignored |

### Failed / warnings
| Test | Result |
|---|---|
| Brief reaches a human (email/notification) | ❌ No mechanism exists (C-01) |
| Cal.com availability matches the stated hours | ❌ Weekends and holidays bookable (H-01) |
| Cal.com popup cold load, desktop | ⚠️ Spinner after 21 s in one run; 39 s to render in another; no fallback (H-04) |
| Rate limiting on `/api/inquiries` | ❌ 25/25 scripted posts accepted (M-01) |
| No-Origin POST rejected | ❌ Accepted (M-01) |
| Security headers present | ❌ None from the Next server (M-02) |
| Sitemap/robots host | ⚠️ Temporary `chatgpt.site` host (H-07) |
| Canonical / `og:image` / JSON-LD | ❌ Absent on all pages (H-07) |
| Lab vitals, throttled mobile | ⚠️ Home LCP 3.0 s, blocking time 1.26 s; Services LCP 3.3 s, blocking time 2.4 s; Contact LCP 1.7 s; CLS ≤ 0.003 (H-06) |
| Home page weight after scroll | ⚠️ 10.8–13.1 MB (H-06) |

### Not performed
- **ESLint**: not installed in the project, and adding it was out of scope.
- **Lighthouse**: not installed. Vitals above come from Chrome's PerformanceObserver under throttling, not Lighthouse scores.
- **Playwright**: not installed. The repo's existing CDP approach was used instead. The repo's own `npm run test:e2e` was **not** re-run because it rebuilds into `.next-e2e`.
- **Real Cal.com booking, confirmation and reminder emails, the Google Meet link, rescheduling and cancellation**: not performed, to avoid creating real calendar events.
- Real-device testing, screen-reader testing, and checks of the live production domain.

### Requires manual verification by the owner
1. Make one real test booking per event type and confirm: the Google Calendar event, the Meet link, confirmation and reminder emails to both sides, and that reschedule and cancel work (README §1 step 7).
2. Confirm the Cal.com availability schedule, holidays, buffers and minimum notice (H-01).
3. Confirm whether `CALCOM_WEBHOOK_SECRET` is set on the host and the webhook is registered. Locally it returns 503 "not configured."
4. Confirm the production domain and set `NEXT_PUBLIC_SITE_URL` (H-07).
5. Check the security headers on the live domain (M-02).
6. Time the Cal.com popup from a US connection in a normal browser (H-04).

---

## H. Recommended Improvement Roadmap

### Phase 1 — Critical fixes (before promoting the site)
| Task | Expected benefit | Priority |
|---|---|---|
| Lead notification email/Slack + visitor confirmation (C-01) | No lost leads; the "one business day" promise becomes keepable | P1 |
| Rate limit + bot check on the inquiry API (M-01) | Keeps the inbox clean once notifications exist | P1 |
| Fill in the company email, LinkedIn, location and legal entity; add a footer contact line (C-02) | Basic legitimacy | P1 |
| Fix Cal.com availability and holidays; align `site.studio` (H-01) | No unstaffed bookings | P1 |
| Set the production origin, canonicals and `og:image`; fix sitemap/robots (H-07) | Correct indexing and good-looking shares | P1 |
| Popup timeout fallback + preconnect (H-04) | No dead-end spinners at the point of booking | P1 |

### Phase 2 — Conversion improvements
| Task | Expected benefit | Priority |
|---|---|---|
| One booking destination and CTA label; clarify free vs. paid meetings (H-03) | Less hesitation at commitment | P1 |
| Hero positioning line + "Book a free call" button (H-05) | Faster understanding and earlier conversions | P1 |
| Team section with real people (C-02 / H-02) | The largest trust gain for the effort | P1 |
| Service CTAs offer a call with the service prefilled (M-09) | Shorter path from interest to call | P2 |
| A "what happens after you book" timeline on the booking page and in emails | Lower no-show rate; sets expectations | P2 |
| Engagement ranges / typical durations (M-06) | Better-qualified calls | P2 |
| Consolidate the "new studio" messaging into one confident statement (M-10) | Reads as a strength rather than an apology | P2 |

### Phase 3 — UI/UX improvements
| Task | Expected benefit | Priority |
|---|---|---|
| Replace the running-app demo with a business demo (M-03) | Removes template feel | P2 |
| Visible FAQ answers on home (M-04) | Objections handled at a glance | P2 |
| Add US Central/Pacific rows; state the team's base (M-05) | Clarity for the target market | P2 |
| Merge the home footers; add contact details (M-08) | Cleaner finish | P3 |
| Tap targets, image dimensions, sound toggle, sticky mobile CTA (L-01–L-04) | Polish and accessibility | P3 |

### Phase 4 — SEO & performance
| Task | Expected benefit | Priority |
|---|---|---|
| Four indexable service pages + updated redirects (H-08, M-07) | Rank for service queries; shareable sales pages | P2 |
| Replace the 121-frame footer sequence; shorten pinned scrolls; compress the largest renders (H-06) | Home page from about 11–13 MB to a few MB; faster mobile LCP | P2 |
| JSON-LD (Organization, Service, FAQPage) from real facts only | Rich results and AI answer engines | P2 |
| Security headers (M-02) | Hardening; credibility with security buyers | P2 |
| Analytics + conversion events (H-09) | Funnel visibility | P2 |
| Re-run Lighthouse and collect real-user Core Web Vitals | Confirms the gains | P3 |

### Phase 5 — Advanced business improvements
| Task | Expected benefit | Priority |
|---|---|---|
| Publish pilot case studies as they finish (`kind: "case-study"`) with real metrics and client permission (H-02) | The strongest proof an agency can show | P2 |
| A lightweight lead view: a small authenticated admin page, or a sync to a CRM such as HubSpot, linking briefs and Cal.com bookings by email | One place for every lead and its status | P2 |
| Lead qualification: route large-budget briefs straight to a Project Consultation link and small ones to the Discovery Call | Better use of senior time | P3 |
| Onboarding kit: NDA template, a "what to prepare" checklist, proposal template | A smoother path from call to contract | P3 |
| Complete legal pages via counsel (H-10) | Passes procurement reviews | P2 |
| Optional insights or blog, only if it can be kept up | Expertise signal and long-tail SEO | P3 |

---

## Appendix — Environment and artifacts

- **Local test server:** production build served with `next start` from a temporary `.next-audit` folder (deleted after testing). The inquiry database was redirected to a scratch file outside the repository, so the project's real `.data/` database was not created or modified.
- **Side effect handled:** `next build` added the temporary folder to `tsconfig.json`; the file was restored to its committed content.
- **Added to the repository by this audit:** `AUDIT_REPORT.md` and `audit/screenshots/` (about 7.7 MB). Nothing else in the project was changed.
- **No external bookings, emails or calendar events were created.**
