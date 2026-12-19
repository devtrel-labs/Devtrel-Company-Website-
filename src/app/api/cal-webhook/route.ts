import { receiveCalWebhook } from "@/lib/bookings";
import { runStatement } from "@/lib/inquiry-store";

export const runtime = "nodejs";

// Subscriber URL for Cal.com: https://<your domain>/api/cal-webhook
// Set CALCOM_WEBHOOK_SECRET to the secret entered in Cal.com. It never reaches the browser.
export function POST(request: Request) {
  return receiveCalWebhook(request, runStatement, process.env.CALCOM_WEBHOOK_SECRET ?? "");
}
