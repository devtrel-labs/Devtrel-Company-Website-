// Solution blueprints: how we would approach a common problem.
// These are illustrative designs, not client case studies. Replace each one with
// a pilot case study (set `kind: "case-study"`) once a matching project wraps up.

import type { ServiceId } from "./services";

type Solution = {
  id: string;
  kind: "blueprint" | "case-study";
  title: string;
  sector: string;
  services: readonly ServiceId[];
  image: string;
  problem: string;
  system: readonly string[];
  outcome: readonly string[];
  measure: readonly string[];
};

export const solutions: readonly Solution[] = [
  {
    id: "self-service-booking",
    kind: "blueprint",
    title: "Bookings without the phone tag.",
    sector: "Service businesses",
    services: ["web", "ai"],
    image: "/agency/process/plan.webp",
    problem:
      "Customers call or email to book. Staff check the calendar, retype the details into the CRM and send confirmations by hand, and a busy afternoon means missed calls.",
    system: [
      "A booking page shows live availability and holds a slot while the customer confirms.",
      "Each booking writes one record to the calendar and the CRM, with a request ID so retries never double-book.",
      "An assistant drafts reminders and reschedule replies that staff approve in one click.",
    ],
    outcome: [
      "Customers book at any hour without waiting for a callback.",
      "Every booking exists once, in the place your team already works.",
      "Staff review messages instead of retyping them.",
    ],
    measure: ["Share of bookings made online", "Time from request to confirmation"],
  },
  {
    id: "offline-field-app",
    kind: "blueprint",
    title: "Field crews that keep working offline.",
    sector: "Field services and logistics",
    services: ["web"],
    image: "/agency/route/app.webp",
    problem:
      "Crews lose signal in basements and loading bays. Job notes end up on paper, photos arrive days later and the office can’t tell which jobs are finished.",
    system: [
      "A mobile app queues updates on the device and shows what is saved and what still needs a connection.",
      "Changes sync with a stable identifier, so a retry is recognized instead of duplicated.",
      "A dispatch dashboard shows job status, photos and sign-offs as soon as they arrive.",
    ],
    outcome: [
      "Crews record work where it happens.",
      "The office sees the same job record as the crew.",
      "Fewer calls to ask whether a job is done.",
    ],
    measure: ["Jobs closed on the day", "Updates waiting to sync"],
  },
  {
    id: "inbox-to-crm",
    kind: "blueprint",
    title: "From inbox to CRM in one review.",
    sector: "Sales and support teams",
    services: ["ai"],
    image: "/agency/route/automation.webp",
    problem:
      "Inquiries arrive by email and web form. Someone copies names, companies and requests into the CRM, then writes a first reply, often hours later.",
    system: [
      "An assistant extracts the agreed fields and matches each inquiry to an existing contact or account.",
      "It drafts a reply and a CRM update, and places both in an approval queue beside the original message.",
      "Unusual requests go to a named person. A test set checks the workflow after each change.",
    ],
    outcome: [
      "Faster first replies without sending anything unreviewed.",
      "Cleaner CRM records with fewer duplicates.",
      "A clear boundary between what the assistant drafts and what people decide.",
    ],
    measure: ["Time to first reply", "Corrections per hundred drafts"],
  },
  {
    id: "role-based-access",
    kind: "blueprint",
    title: "Who can see this record?",
    sector: "SaaS and customer portals",
    services: ["security", "web"],
    image: "/story/faq/lock.webp",
    problem:
      "A product grew quickly. Roles were added one at a time, and nobody is sure whether a limited user can still reach records through search, exports or the API.",
    system: [
      "We map every sensitive action and the roles that should be able to perform it.",
      "We test sign-in, sessions, API permissions and file sharing against that map, on the server, not only in the interface.",
      "Important boundaries become automated checks that run whenever access rules change.",
    ],
    outcome: [
      "A permissions table your team can maintain.",
      "Fixes ranked by impact, each one verified by a retest.",
      "New roles that can be added without guesswork.",
    ],
    measure: ["Open high-risk findings", "Access checks covered by tests"],
  },
  {
    id: "compliance-readiness",
    kind: "blueprint",
    title: "Ready for the security questionnaire.",
    sector: "B2B software",
    services: ["security"],
    image: "/agency/check.webp",
    problem:
      "A large prospect sends a security questionnaire and asks about SOC 2 or ISO 27001. The answers exist in people’s heads, not in policies or evidence.",
    system: [
      "A gap assessment compares your current practices with the controls the framework expects.",
      "We draft the missing policies, set up access reviews and organize evidence by control.",
      "A readiness review prepares your team for the independent auditor.",
    ],
    outcome: [
      "Consistent answers to security questionnaires.",
      "Evidence organized before the audit starts.",
      "A named owner for each control.",
    ],
    measure: ["Controls with current evidence", "Questionnaire turnaround time"],
  },
  {
    id: "search-to-inquiry",
    kind: "blueprint",
    title: "Search traffic that becomes inquiries.",
    sector: "Local and professional services",
    services: ["growth", "web"],
    image: "/motion/services/lens.webp",
    problem:
      "The site gets visits, but few inquiries. Service pages answer every question at once, and nobody knows which searches or campaigns lead to sales.",
    system: [
      "We group searches by the question behind them and give each group a page that answers it.",
      "Technical fixes make those pages easy to reach, quick to load and clear to search engines.",
      "Forms and booked calls carry their source into the CRM, so sales can report which leads were useful.",
    ],
    outcome: [
      "Pages that match what people are actually looking for.",
      "Inquiries you can trace to a search or campaign.",
      "A budget conversation based on qualified leads, not clicks.",
    ],
    measure: ["Qualified inquiries per month", "Inquiries with a known source"],
  },
] as const;
