import { reply, submitInquiry } from "@/lib/inquiries";
import { saveInquiry } from "@/lib/inquiry-store";

export const runtime = "nodejs";

function siteOrigin(request: Request): string {
  // Set a canonical public origin when a reverse proxy rewrites the Host header.
  const configured = process.env.DEVTREL_SITE_ORIGIN;
  if (configured) return new URL(configured).origin;

  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const protocol = forwarded === "https" || forwarded === "http" ? forwarded + ":" : url.protocol;
  return new URL(protocol + "//" + host).origin;
}

export function POST(request: Request) {
  let origin: string;
  try {
    origin = siteOrigin(request);
  } catch {
    return reply(400, "Please send the form from this site.");
  }
  return submitInquiry(request, saveInquiry, origin);
}
