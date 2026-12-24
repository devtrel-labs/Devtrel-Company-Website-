// Carries a sent project brief from the Contact page to the booking page, so the visitor doesn't
// type the same details twice. It lives in sessionStorage (this tab only, cleared when the tab
// closes) and never in the URL, so names and emails stay out of links, history and server logs.
import type { BriefDraft } from "@/content/brief";

const key = "devtrel:brief-for-booking";
const fields = ["name", "email", "company", "budget", "timeline", "project"] as const;

export function saveBriefForBooking(draft: BriefDraft) {
  try {
    sessionStorage.setItem(key, JSON.stringify(draft));
  } catch {
    // Storage can be disabled. The booking page then simply starts empty.
  }
}

/** The saved brief, or null when there is none or it doesn't look like one. */
export function loadBriefForBooking(): BriefDraft | null {
  try {
    const data: unknown = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (!data || typeof data !== "object") return null;
    const record = data as Record<string, unknown>;
    if (!fields.every((f) => typeof record[f] === "string")) return null;
    if (!Array.isArray(record.services) || !record.services.every((s) => typeof s === "string"))
      return null;
    const draft = record as BriefDraft;
    return draft.name && draft.email ? draft : null;
  } catch {
    return null;
  }
}

export function clearBriefForBooking() {
  try {
    sessionStorage.removeItem(key);
  } catch {}
}
