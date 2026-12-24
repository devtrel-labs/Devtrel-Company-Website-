// Online booking through Cal.com. Cal.com owns availability, buffers, minimum notice,
// Google Calendar conflict checks, Google Meet links, emails, rescheduling and cancellation.
// The website only embeds the booking page and shows the result.
//
// Every booking call to action on the site leads to one page, /book-a-meeting (see bookingHref).
// There the visitor picks one of the bookingEvents below, then a time in the inline Cal.com
// booker. Set NEXT_PUBLIC_CALCOM_USERNAME before building to switch that page from the manual
// request picker to the live booker. These values are public by design: they are the same as the
// booking page URL. Never put API keys or webhook secrets in NEXT_PUBLIC_ variables.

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
  /** How long the booker can load before the page offers a direct link to the Cal.com page. */
  slowAfterMs: 6000,
  /** Embed namespace of the inline booker on the booking page. */
  namespace: "devtrel",
  /** Brand colours for the booker, matching the site's --ink and --sun. */
  brand: { "cal-brand": "#10100f", "cal-brand-text": "#ffca0a" },
  /**
   * Identifiers of the custom booking questions in each Cal.com event type. The brief prefills
   * them so visitors don't type the same details twice. Name, email and Additional notes
   * (the project description) are Cal.com's built-in fields.
   */
  fields: { company: "company", service: "service", budget: "budget", timeline: "timeline" },
};

export type BookingEvent = {
  /** Unique id. Matches the event type slug at the end of the URL. */
  id: string;
  title: string;
  description: string;
  /** Who the call suits, so visitors can choose without guessing. */
  fit: string;
  /** Optional short tag on the card, e.g. "Start here". */
  badge?: string;
  /**
   * Default length, shown on the page only. Cal.com's event type setting is the source of truth.
   * Checked against Cal.com's public event types for devtrel-team on 2026-12-20.
   */
  minutes: number;
  /** Other lengths the visitor can choose in Cal.com, if any. */
  otherMinutes?: readonly number[];
  /** The exact Cal.com booking page. Change a link here and every button follows. */
  url: string;
  /** Button label. */
  label: string;
  icon: "discovery" | "project" | "technical";
  free?: boolean;
};

export const bookingEvents: readonly BookingEvent[] = [
  {
    id: "discovery-call",
    title: "Free Discovery Meeting",
    description:
      "Tell us about your business, your goals and what you want to build. No commitment, just a focused first conversation.",
    fit: "You’re new to Devtrel or still shaping the idea.",
    badge: "Start here",
    minutes: 30,
    otherMinutes: [15, 20],
    url: "https://cal.com/devtrel-team/discovery-call",
    label: "Book a Free Discovery Meeting",
    icon: "discovery",
    free: true,
  },
  {
    id: "project-consultation",
    title: "Project Consultation",
    description:
      "Go deeper on a new product or the next stage of an existing one: scope, priorities, budget, timeline and the right way to work together.",
    fit: "You have a project in mind and want to agree on scope and next steps.",
    minutes: 60,
    otherMinutes: [30, 120],
    url: "https://cal.com/devtrel-team/project-consultation",
    label: "Discuss Your Project",
    icon: "project",
  },
  {
    id: "technical-meeting",
    title: "Technical Meeting",
    description:
      "Work through architecture, integrations, technical challenges and feasibility with our engineers.",
    fit: "Your team needs answers on architecture, integrations or feasibility.",
    minutes: 60,
    otherMinutes: [120, 150, 240],
    url: "https://cal.com/devtrel-team/technical-meeting",
    label: "Schedule Technical Meeting",
    icon: "technical",
  },
];

/** The Cal.com link for the embed: the URL's path without the leading slash, e.g. "devtrel-team/discovery-call". */
export const calLinkOf = (url: string) => new URL(url).pathname.replace(/^\/+|\/+$/g, "");

/** The meeting types offered by the inline booker on the booking page. */
export type MeetingType = {
  slug: string;
  calLink: string;
  url: string;
  name: string;
  minutes: number;
  purpose: string;
  free?: boolean;
};

export const meetingTypes: readonly MeetingType[] = bookingEvents.map((e) => ({
  slug: e.id,
  calLink: calLinkOf(e.url),
  url: e.url,
  name: e.title,
  minutes: e.minutes,
  purpose: e.description,
  free: e.free,
}));

/** True when `slug` names one of the meeting types above. */
export const isMeetingType = (slug: unknown): slug is string =>
  typeof slug === "string" && meetingTypes.some((m) => m.slug === slug);

/** The meeting type selected when nothing else is asked for. */
export const defaultMeetingType = isMeetingType(calcom.defaultType)
  ? calcom.defaultType
  : meetingTypes[0].slug;

/** The one booking page. Every "Book a meeting" link on the site uses this. */
export const bookingPath = "/book-a-meeting";

/**
 * A link to the booking page. With a meeting type, it opens on the calendar for that type; a
 * service id ("web", "ai", "security", "growth") prefills the service booking question.
 */
export function bookingHref({ type, service }: { type?: string; service?: string } = {}) {
  const query = new URLSearchParams();
  if (type) query.set("type", type);
  if (service) query.set("service", service);
  const search = query.toString();
  return bookingPath + (search ? "?" + search : "") + (type ? "#schedule" : "");
}

/** Cal.com pages for managing a booking, linked from the confirmation panel. */
export const manageLinks = (uid: string) => ({
  reschedule: `${calcom.origin}/reschedule/${encodeURIComponent(uid)}`,
  cancel: `${calcom.origin}/booking/${encodeURIComponent(uid)}?cancel=true`,
});
