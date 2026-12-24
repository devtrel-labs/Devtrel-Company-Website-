"use client";
import { useState } from "react";
import ProjectBrief from "@/components/dialogs/ProjectBrief";
import { bookingHref, calcom } from "@/content/booking";
import type { BriefDraft } from "@/content/brief";
import { site } from "@/content/site";
import { saveBriefForBooking } from "@/lib/brief-handoff";

const { replyWithin } = site;

/**
 * The written way in: a project brief. Booking a call has its own page; after sending a brief,
 * the visitor can carry the same details there instead of typing them again.
 */
export default function ContactDesk() {
  const [sent, setSent] = useState<BriefDraft | null>(null);
  const live = Boolean(calcom.username);

  return (
    <section className="dt-contact" id="brief">
      <div>
        <p className="dt-label">Send a project brief</p>
        <h2>Tell us what you need.</h2>
        <p className="dt-copy">
          What takes your team too long? Where do customers need help? Share an example without
          private details. A budget range and timeline help us suggest the right first step.
        </p>
        <h3>What happens next?</h3>
        <p className="dt-copy">
          We read every brief and reply by email within {replyWithin}.{" "}
          {live && "Want to talk it through? After sending, you can book a meeting with these details filled in."}{" "}
          Sending this form carries no commitment.
        </p>
      </div>
      <div className="dt-form">
        <ProjectBrief
          standalone
          onSent={setSent}
          afterSent={
            live && sent ? (
              <a
                className="primary"
                href={bookingHref({ type: "project-consultation" })}
                onClick={() => saveBriefForBooking(sent)}
              >
                Book a meeting about this brief
              </a>
            ) : null
          }
        />
      </div>
    </section>
  );
}
