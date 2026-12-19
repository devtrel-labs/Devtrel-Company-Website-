# Devtrel

Development without limits

The Golden Yellow website for DevTrel Technologies uses the Next.js App Router, React and TypeScript. It presents the studio's three pillars (Build, Protect, Grow) and four service lines. Educational illustrations and solution blueprints use sample information. Keep the company's history separate from the individual experience of team members.

## Page guide

The public sitemap covers five pages plus the privacy notice and site terms. The header menu shows Services, Solutions, About and Contact, and every page ends with a **Book a consultation** call to action.

| Page | Goal | Content and editing |
| --- | --- | --- |
| Home `/` | Introduce the three pillars, summarize the services, explain the 4-step process and drive bookings. | Sections in `src/components/` (`Pillars.tsx`, `Services.tsx`, `chapters/Process.tsx`). Order in `src/app/page.tsx`. |
| Services `/services` | Detail the four service lines: tech stack, sample deliverables and engagement models. | All copy in `src/content/services.ts` (`pillars`, `services`, `engagements`). Page in `src/app/services/`, interactive samples in `src/components/agency/ServiceLab.tsx`. |
| Solutions `/solutions` | Solution blueprints as Problem → System → Outcome. | `src/content/solutions.ts`. When a pilot project wraps up, replace a blueprint and set `kind: "case-study"`. |
| About `/about` | Mission, brand promise and team portfolios. | `src/app/(agency)/about/`. Add people to `src/content/team.ts`. The team section stays hidden while the list is empty. |
| Contact `/contact` | Qualified inquiries: structured brief, consultation booking, direct channels, time zone coverage and pre-sales FAQs. | Business details in `src/content/site.ts`, FAQs in `src/content/faq.ts`, components in `src/components/contact/`. |
| Privacy, Terms | Site notices. | `src/components/agency/Policy.tsx`. |
| Shared elements | Navigation, sections, scroll behavior. | `src/components/agency/links.ts`, `Book.tsx`, `Motion.tsx` and `src/styles/`. |

Use `/contact?service=web#brief` to preselect a service (`web`, `ai`, `security` or `growth`). The visitor can still edit the choice. The artwork in `public/agency/` is ready to use. The optional Blender files under `tools/agency/` use macOS font paths. Update those paths to regenerate the artwork on another platform.

### Before launch: fill in `src/content/site.ts`

| Field | What it controls |
| --- | --- |
| `channels.email`, `phone`, `whatsapp`, `linkedin` | Direct channels on the Contact page. Empty values are hidden, and the "Contact us directly" option appears once at least one is set. |
| `consultation.calendarUrl` | Optional live scheduling link (Cal.com, Calendly…) shown beside the booking picker. |
| `consultation.minutes`, `free` | Call length and whether it is free, used in the picker and FAQs. |
| `studio.timeZone`, `days`, `start`, `end` | The hours offered in the picker and the time zone coverage table. Defaults to 9:00–18:00 UTC, Monday to Friday. |
| `replyWithin` | The reply promise used across the Contact page. |
| `regions` | Rows in the time zone coverage table. |

The budget ranges in the brief are in US dollars. Change them in `src/components/dialogs/ProjectBrief.tsx` and `src/lib/inquiries.js` together.

### Booking a consultation

The picker shows studio hours converted to the visitor's time zone, at least 12 hours ahead, over the next six working days. Choosing a time attaches it to the brief, so one submission records both the request and the project details. It is a request, not a reservation. Confirm each call by email. If you set `calendarUrl`, visitors can also book directly in that calendar.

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
npm start
```

The unit tests exercise validation, safe retries, conflicts, the database upgrade, redirects and consultation time zone maths against in-memory data. The production test starts the built app on a temporary loopback port, checks the sitemap, every internal link and anchor, the key content of each page, legacy redirects and the error page, and submits a sample brief with a requested call twice to a disposable database. It closes the server and removes the test data on completion.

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

Open [localhost:8772](http://127.0.0.1:8772). This preview uses an in-memory database that resets on exit. The build exports the Next.js pages to `dist/client` and bundles the Worker in `dist/server/index.js`. On the hosted site, `server/index.js` saves inquiries through the existing D1 binding named `DB`. Keep the Worker, hosting manifest and the migrations under `drizzle/` together. Apply `0001_inquiry_details.sql` to the D1 database before deploying this version. Uploading only the static pages would leave the form without an endpoint.

The regular Node build remains in `.next/` and uses `npm start`. The hosted build does not replace it.
