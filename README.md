# Devtrel

Development without limits

The Golden Yellow website for DevTrel Technologies uses the Next.js App Router, React and TypeScript. It presents the studio's three pillars (Build, Protect, Grow) and four service lines. Educational illustrations and solution blueprints use sample information. Keep the company's history separate from the individual experience of team members.

## Page guide

The public sitemap covers six pages plus the privacy notice and site terms. The header menu shows Services, Solutions, About and Contact. Every booking button on the site says **Book a meeting** and leads to one page, `/book-a-meeting`.

| Page | Goal | Content and editing |
| --- | --- | --- |
| Home `/` | Introduce the three pillars, summarize the services, explain the 4-step process and drive bookings. | Sections in `src/components/` (`Pillars.tsx`, `Services.tsx`, `chapters/Process.tsx`). Order in `src/app/page.tsx`. |
| Services `/services` | Detail the four service lines: tech stack, sample deliverables and engagement models. | All copy in `src/content/services.ts` (`pillars`, `services`, `engagements`). Page in `src/app/services/`, interactive samples in `src/components/agency/ServiceLab.tsx`. |
| Solutions `/solutions` | Solution blueprints as Problem → System → Outcome. | `src/content/solutions.ts`. When a pilot project wraps up, replace a blueprint and set `kind: "case-study"`. |
| About `/about` | Mission, brand promise and team portfolios. | `src/app/(agency)/about/`. Add people to `src/content/team.ts`. The team section stays hidden while the list is empty. |
| Book a meeting `/book-a-meeting` | The one place to book: step 1 chooses the meeting, step 2 picks a time in the live booker. | Meeting types in `src/content/booking.ts`, components in `src/components/booking/`. |
| Contact `/contact` | Written inquiries: structured brief, a link to the booking page, direct channels, time zone coverage and pre-sales FAQs. | Business details in `src/content/site.ts`, FAQs in `src/content/faq.ts`, components in `src/components/contact/`. |
| Privacy, Terms | Site notices. | `src/components/agency/Policy.tsx`. |
| Shared elements | Navigation, sections, scroll behavior. | `src/components/agency/links.ts`, `Book.tsx`, `Motion.tsx` and `src/styles/`. |

Use `/contact?service=web#brief` to preselect a service in the brief (`web`, `ai`, `security` or `growth`). On the booking page, `?type=` preselects the meeting (`discovery-call`, `project-consultation` or `technical-meeting`) and `?service=` prefills the service booking question, for example `/book-a-meeting?type=technical-meeting&service=ai#schedule`. Build these links with `bookingHref()` from `src/content/booking.ts`. `/book` and `/book-a-call` redirect to the booking page. The visitor can still change every choice. The artwork in `public/agency/` is ready to use. The optional Blender files under `tools/agency/` use macOS font paths. Update those paths to regenerate the artwork on another platform.

### Before launch: fill in `src/content/site.ts`

| Field | What it controls |
| --- | --- |
| `channels.email`, `phone`, `whatsapp`, `linkedin` | Direct channels on the Contact page. Empty values are hidden, and the "Contact us directly" option appears once at least one is set. |
| `consultation.calendarUrl` | Optional live scheduling link (Cal.com, Calendly…) shown beside the booking picker. |
| `consultation.minutes`, `free` | Meeting length and whether it is free, used in the picker and FAQs. |
| `studio.timeZone`, `days`, `start`, `end` | The hours offered in the picker and the time zone coverage table. Defaults to 9:00–18:00 UTC, Monday to Friday. |
| `replyWithin` | The reply promise used across the Contact page. |
| `regions` | Rows in the time zone coverage table. |

The budget ranges in the brief are in US dollars. Change the labels in `src/content/brief.ts` and the ids in `src/lib/inquiries.js` together.

## Online booking (Cal.com, Google Calendar and Google Meet)

The booking page (`/book-a-meeting`) books meetings through Cal.com's official inline embed. There are no booking popups: the home page cards and every **Book a meeting** button link to this page, already set to the chosen meeting. Cal.com's native integrations do the rest: it reads your Google Calendar to hide busy times and prevent double bookings, writes confirmed bookings to the calendar with the client's details, creates the Google Meet link, sends confirmation and reminder emails to both sides, and handles rescheduling and cancellation (which frees the slot). The website builds no calendar or Meet logic of its own and never sees Google credentials.

| Situation | What visitors see |
| --- | --- |
| `NEXT_PUBLIC_CALCOM_USERNAME` is empty | The manual "request a time" picker. It's a request, not a reservation, so confirm each one by email. |
| Cal.com is configured | Step 1: three meeting cards (**Choose this meeting**). Step 2: the live Cal.com booker for the chosen meeting. Times use the visitor's time zone, which Cal.com detects and lets them change. If the calendar takes more than 6 s, a link to the same meeting on Cal.com appears. |
| Cal.com is configured but fails to load (script blocked, link error or no response within 15 s) | A short notice, then the manual picker. Briefs keep working. |

After Cal.com reports a booking, the page shows a confirmation with the date, time, time zone, the Google Meet link when Cal.com provides it, and links to reschedule or cancel. A booking that needs approval shows as **requested**, not booked. After a visitor sends a project brief on the Contact page, **Book a meeting about this brief** opens the booking page on the Project Consultation with their name, email, company, service, budget, timeline and description already filled in. The details travel in the tab's `sessionStorage`, never in the URL, and are cleared once the booking is made (`src/lib/brief-handoff.ts`).

The code is in `src/components/booking/` (`BookingDesk.tsx` runs the two steps, `CalBooking.tsx` the booker and confirmation, `ManualBooking.tsx` the fallback picker), `src/lib/cal-embed.ts` (Cal.com's loader) and `src/content/booking.ts` (configuration and meeting types). Styles are in `src/styles/booking.css` (cards) and `src/styles/booker.css` (step 2).

### 1. Set up Cal.com

1. Create the account, ideally with the company Google Workspace address. A team account (`team/devtrel`) also works as the username.
2. Under **Settings > Calendars**, connect Google Calendar with the Workspace account. Turn on conflict checking for every calendar that should block time, and choose the calendar where new bookings are added.
3. Under **Settings > Conferencing**, install **Google Meet** and set it as the default.
4. Under **Availability**, set your working hours and time zone. The page never hardcodes availability. Cal.com is the source of truth.
5. Create three event types. The site links to them by the full URLs in `bookingEvents` in `src/content/booking.ts`; change those URLs if your slugs or username differ:

   | Event type | Slug | Length |
   | --- | --- | --- |
   | Free Discovery Meeting | `discovery-call` | 30 min (also 15 or 20) |
   | Project Consultation | `project-consultation` | 60 min (also 30 or 120) |
   | Technical Meeting | `technical-meeting` | 60 min (also 120, 150 or 240) |

   In each one, set **Location** to Google Meet, and under **Limits** set a buffer (for example 10 minutes before and after) and a minimum notice (for example 12 hours). Turn on **Requires confirmation** if you want to approve bookings first.
6. In each event type's **Advanced > Booking questions**, keep Name, Email and Additional notes, and add these questions. The **identifier** must match `calcom.fields` in `src/content/booking.ts`, and select options must use exactly these labels so the brief can prefill them:

   | Identifier | Type | Options |
   | --- | --- | --- |
   | `company` | Short text, optional | |
   | `service` | Select | Web & Mobile Development, AI Automation, Cybersecurity & Compliance, SEO & Digital Growth, Not sure yet |
   | `budget` | Select | Under $5k, $5k–$15k, $15k–$50k, $50k+, Not sure yet |
   | `timeline` | Select | Within a month, In 1–3 months, In 3–6 months, Just exploring |

7. Make one test booking on the Cal.com page itself. Check that the event appears in Google Calendar with a Meet link and that both confirmation emails arrive.

### 2. Configure the website

Set these before `npm run build`. Next.js builds `NEXT_PUBLIC_` values into the page, so changing them needs a rebuild. They are the same values as your public booking link, so they are safe in the browser.

| Variable | Example | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CALCOM_USERNAME` | `devtrel` | Turns on the live booker. |
| `NEXT_PUBLIC_CALCOM_EVENT_TYPE` | `discovery-call` | Meeting type selected first. |
| `NEXT_PUBLIC_CALCOM_ORIGIN` | `https://cal.eu` | Only for Cal.com EU or self-hosted. Default `https://cal.com`. |
| `NEXT_PUBLIC_CALCOM_EMBED_URL` | | Only if your instance serves `embed.js` elsewhere. |
| `NEXT_PUBLIC_CALCOM_LOAD_TIMEOUT_MS` | `15000` | Wait before falling back to the manual picker. |
| `CALCOM_WEBHOOK_SECRET` | (random string) | **Secret, server only.** Verifies webhooks. |

See `.env.example`. Never commit real values or put the webhook secret in a `NEXT_PUBLIC_` variable.

### 3. Webhook (optional, recommended)

The webhook keeps a minimal record of each booking next to the project briefs: status, time, event type, attendee name, email and time zone, the company, service, budget and timeline answers, and the meeting link. The project description stays in Cal.com.

1. Generate a long random secret and set it as `CALCOM_WEBHOOK_SECRET`. On the Node server, use an environment variable. On the hosted Worker, store it as a secret.
2. In Cal.com, go to **Settings > Developer > Webhooks** and add `https://<your domain>/api/cal-webhook` with the same secret. Select Booking created, Booking rescheduled, Booking cancelled, Booking requested and Booking rejected.
3. Apply `drizzle/0002_bookings.sql` (see the migration notes below) and use Cal.com's **Ping test**.

Every request is checked against the `X-Cal-Signature-256` HMAC-SHA256 signature before anything is read. Without a secret, the endpoint refuses all requests. Repeated deliveries change nothing, and events that arrive out of order never move a booking backwards: a late "created" can't undo a cancellation. A reschedule marks the old booking `rescheduled` and links it to the new one. If the database is unavailable, the endpoint returns 503 without echoing any data.

### Deployment checklist

1. Finish the Cal.com setup above and make a test booking on Cal.com.
2. Set the `NEXT_PUBLIC_CALCOM_*` variables, then run `npm run build`.
3. Apply `drizzle/0001_inquiry_details.sql` and `drizzle/0002_bookings.sql` to the hosted D1 database. The Node server applies them automatically.
4. Set `CALCOM_WEBHOOK_SECRET` on the server or Worker and add the webhook in Cal.com.
5. Deploy. On the live Contact page, book a real meeting, then reschedule and cancel it from the confirmation email. Check Google Calendar each time, and check the `bookings` table if you use the webhook.
6. If the site sets a Content Security Policy, allow `https://app.cal.com` in `script-src`, and `https://cal.com` and `https://app.cal.com` in `frame-src` (or your EU or self-hosted origin).

### Retired URLs

Older pages redirect to the closest new page (`/process` → `/#process`, `/standards`, `/industries/*`, `/insights/*` and `/work/*` → `/solutions`, `/careers` → `/about`, `/faq` → `/contact#faq`, and the old `/services/<slug>` pages → the matching `/services#service-…`). The table is in `src/lib/redirects.js`. The Next.js server, the hosted Worker and the preview all use it. The redirects are temporary (307). Switch `permanent` to `true` once the structure is final.

## Services

The services overview at `/services` includes a four-part key assembly, a scope planning guide, a chapter for each service line with its stack, deliverables and a sample, and the engagement models. Use the navigation to skip to any chapter, or enable reduced motion for still illustrations. The project form uses the same inquiry endpoint as the homepage.

The Services overview is in `src/app/services/`. Key artwork is in `public/motion/key/`. To regenerate full-resolution transparent source layers with Blender, run the following command from an empty output directory, substituting the absolute path to the supplied script. The existing WebP files are ready for use.

```sh
blender -b -t 4 -P /path/to/tools/key-switch.py -- 1460 16 cap switch coil socket
```
## Run locally

Use Node.js 24 with npm. Node.js 22.13 or newer is required for the built-in SQLite driver. From the extracted project directory, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No account, API keys or cloud database are required. If you change the port, use the address printed by Next.js.

If macOS blocks filesystem events, use `WATCHPACK_POLLING=1000 npm run dev -- --webpack` for development.

## Test and run a production build

```sh
npm test
npm run typecheck
npm run build
npm run test:production
npm run test:e2e
npm start
```

`npm run test:e2e` builds a copy of the site with a test Cal.com username into `.next-e2e` (your `.next` build is untouched) and drives the Contact page in headless Edge or Chrome. It intercepts the Cal.com embed script and answers with a stand-in that implements the embed's events, so it checks the website's side of booking: meeting types, prefill from the brief, confirmed and pending bookings, time zones, the Meet link, reschedule and cancel updates, all three fallbacks, brief submission and mobile, tablet and desktop layouts. It does not contact Cal.com, Google Calendar or Google Meet. Set `E2E_SKIP_BUILD=1` to reuse the last build and `E2E_SHOTS=<folder>` to save screenshots.

The unit tests exercise validation, safe retries, conflicts, webhook signatures and idempotent booking updates, the database upgrade, redirects and consultation time zone maths against in-memory data. The production test starts the built app on a temporary loopback port, checks the sitemap, every internal link and anchor, the key content of each page, legacy redirects and the error page, and submits a sample brief with a requested call twice to a disposable database. It closes the server and removes the test data on completion.

## Edit the site

| What you want to change | Source |
| --- | --- |
| Page order, metadata and font preloads | `src/app/page.tsx` and `src/app/layout.tsx` |
| Header, hero, pillars, services, studio and footer | `src/components/` |
| Process, handoff and FAQ | `src/components/chapters/` |
| Scrolling, media, navigation and the animated symbol | `src/components/motion/` |
| Project brief and privacy dialogs | `src/components/dialogs/` |
| Layout, type and responsive design | `src/styles/` |
| Media, vector artwork, fonts and licenses | `public/motion/`, `public/story/` and `public/gold/` |

The main sections render to HTML on the server. Client components handle playback, scroll progress, keyboard controls and dialogs. Keep section IDs, classes and data attributes paired with their associated controllers. The motion code listens for changes to the user's reduced-motion setting. Original media production files under `tools/` are optional. The web build uses the finished files in `public/`.

## Project inquiries

The form posts JSON to `/api/inquiries`. A brief holds the name, email, optional company, services, budget range, timeline, project overview, an optional requested call time (UTC) and the visitor's time zone. The Node route in `src/app/api/inquiries/route.ts` uses `src/lib/inquiry-store.ts` and creates `.data/inquiries.sqlite` on first submission. The shared validator and parameterized query live in `src/lib/inquiries.js`. Submitting the same request ID and values again confirms receipt without creating another record. Migrations live in `drizzle/`. The Node store applies them on each write and adds only missing columns, so an existing database upgrades in place. The form stores requests privately. It does not send email.

For a self-hosted Node server, run from the project root with the `drizzle/` directory present. Use a private persistent disk and back it up. Copy `.env.example` to `.env.local` only if you want to override the defaults.

| Setting | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin for the sitemap and robots file. Defaults to the current hosted address. Set before building if you change domains. |
| `DEVTREL_DB_PATH` | SQLite filename on a writable, persistent volume outside `public/`. |
| `DEVTREL_SITE_ORIGIN` | Public origin with scheme and optional port when a reverse proxy rewrites the Host header. |

For a platform with ephemeral storage or multiple independent instances, connect a shared database through the storage adapter before collecting real inquiries. Never put a database or its credentials in `public/`. The ZIP contains no submissions.

## Existing hosted site

The default build creates both the Next.js server and the hosted export. To build and preview just the hosted export locally, run

```sh
npm run build:sites
npm run preview:sites
```

Open [localhost:8772](http://127.0.0.1:8772). This preview uses an in-memory database that resets on exit. The build exports the Next.js pages to `dist/client` and bundles the Worker in `dist/server/index.js`. On the hosted site, `server/index.js` saves inquiries through the existing D1 binding named `DB`. Keep the Worker, hosting manifest and the migrations under `drizzle/` together. Apply `0001_inquiry_details.sql` and `0002_bookings.sql` to the D1 database before deploying this version. The Worker serves the Cal.com webhook at `/api/cal-webhook` and reads `CALCOM_WEBHOOK_SECRET` from its secrets. Uploading only the static pages would leave the form without an endpoint.

The regular Node build remains in `.next/` and uses `npm start`. The hosted build does not replace it.
