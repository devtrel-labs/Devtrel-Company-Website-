// Options for the project brief. The ids are stored with each inquiry and must stay in step
// with the accepted lists in src/lib/inquiries.js. The labels are also sent to Cal.com to
// prefill its booking questions, so Cal.com select options must use the same text.
import { services } from "./services";

export const serviceOptions = [
  ...services.map((s) => ({ id: s.id, short: s.short, name: s.name })),
  { id: "unsure", short: "Help me decide", name: "Not sure yet" },
] as const;

export const budgets = [
  ["under-5k", "Under $5k"],
  ["5k-15k", "$5k–$15k"],
  ["15k-50k", "$15k–$50k"],
  ["50k-plus", "$50k+"],
  ["unsure", "Not sure yet"],
] as const;

export const timelines = [
  ["now", "Within a month"],
  ["1-3-months", "In 1–3 months"],
  ["3-6-months", "In 3–6 months"],
  ["exploring", "Just exploring"],
] as const;

/** What a visitor has entered in the brief so far, used to prefill a booking. */
export type BriefDraft = {
  name: string;
  email: string;
  company: string;
  services: string[];
  budget: string;
  timeline: string;
  project: string;
};

export const label = (list: readonly (readonly [string, string])[], id: string) =>
  list.find(([value]) => value === id)?.[1] ?? "";
