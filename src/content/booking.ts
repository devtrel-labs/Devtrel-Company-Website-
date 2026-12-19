// Online booking through Cal.com. Cal.com owns availability, buffers, minimum notice,
// Google Calendar conflict checks, Google Meet links, emails, rescheduling and cancellation.
// The website only embeds the booking page and shows the result.
//
// Set NEXT_PUBLIC_CALCOM_USERNAME before building to switch the Contact page from the manual
// request picker to the live Cal.com booker. These values are public by design: they are the
// same as the booking page URL. Never put API keys or webhook secrets in NEXT_PUBLIC_ variables.

const value = (v: string | undefined) => (v ?? "").trim();
const origin = value(process.env.NEXT_PUBLIC_CALCOM_ORIGIN) || "https://cal.com";

export const calcom = {
  /** Cal.com username or team path, e.g. "devtrel" or "team/devtrel". Empty disables the booker. */
  username: value(process.env.NEXT_PUBLIC_CALCOM_USERNAME).replace(/^\/+|\/+$/g, ""),
  /** The meeting type selected when the page opens. */
  defaultType: value(process.env.NEXT_PUBLIC_CALCOM_EVENT_TYPE) || "discovery-call",
  /** Booking page origin. Use https://cal.eu for Cal.com EU, or your own self-hosted origin. */
  origin,
  /** The Cal.com embed loader. Defaults to the app subdomain that serves it for cal.com. */
  embedScript:
    value(process.env.NEXT_PUBLIC_CALCOM_EMBED_URL) ||
    (origin === "https://cal.com"
      ? "https://app.cal.com"
      : origin.replace("://cal.", "://app.cal.")) + "/embed/embed.js",
  /** How long to wait for the booker before falling back to the manual request picker. */
  loadTimeoutMs: Number(process.env.NEXT_PUBLIC_CALCOM_LOAD_TIMEOUT_MS) || 15000,
  namespace: "devtrel",
  /**
   * Identifiers of the custom booking questions in each Cal.com event type. The brief prefills
   * them so visitors don't type the same details twice. Name, email and Additional notes
   * (the project description) are Cal.com's built-in fields.
   */
  fields: { company: "company", service: "service", budget: "budget", timeline: "timeline" },
};

export type MeetingType = {
  /** The event type slug in Cal.com, e.g. cal.com/<username>/<slug>. */
  slug: string;
  name: string;
  /** Shown on the page only. Cal.com's event type setting is the source of truth. */
  minutes: number;
  purpose: string;
  free?: boolean;
};

export const meetingTypes: readonly MeetingType[] = [
  {
    slug: "discovery-call",
    name: "Free Discovery Call",
    minutes: 30,
    purpose: "Tell us about your business and what you want to build.",
    free: true,
  },
  {
    slug: "technical-consultation",
    name: "Technical Consultation",
    minutes: 30,
    purpose: "Architecture, integrations, development requirements and feasibility.",
  },
  {
    slug: "project-discussion",
    name: "Project Discussion",
    minutes: 30,
    purpose: "Scope, estimated budget, timeline and the right engagement model.",
  },
  {
    slug: "client-meeting",
    name: "Existing Client Meeting",
    minutes: 30,
    purpose: "Progress, feedback and ongoing support for current projects.",
  },
];

/** Cal.com pages for managing a booking, linked from the confirmation panel. */
export const manageLinks = (uid: string) => ({
  reschedule: `${calcom.origin}/reschedule/${encodeURIComponent(uid)}`,
  cancel: `${calcom.origin}/booking/${encodeURIComponent(uid)}?cancel=true`,
});
