import { receiveCalWebhook } from "../src/lib/bookings.js";
import { reply, submitInquiry } from "../src/lib/inquiries.js";
import { findRedirect } from "../src/lib/redirects.js";

// This adapter is only used when the static site is hosted with a D1 binding.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    // Old bookmarks and retired pages should still have a useful destination.
    const destination = findRedirect(url.pathname);
    if (destination) return Response.redirect(new URL(destination, url), 307);
    const execute = async (sql, values) => {
      const result = await env.DB.prepare(sql)
        .bind(...values)
        .run();
      return result.success ? result.meta?.changes : -1;
    };
    if (url.pathname === "/api/inquiries") return submitInquiry(request, execute, url.origin);
    if (url.pathname === "/api/cal-webhook") {
      // Store the secret as a Worker secret named CALCOM_WEBHOOK_SECRET, never in the code.
      return receiveCalWebhook(request, execute, env.CALCOM_WEBHOOK_SECRET || "");
    }
    if (url.pathname.startsWith("/api/")) return reply(404, "Page not found.");
    return env.ASSETS.fetch(request);
  },
};
