"use client";
import { useEffect, useState } from "react";
import ProjectBrief, { type CallRequest } from "@/components/dialogs/ProjectBrief";
import { calcom, defaultMeetingType, isMeetingType } from "@/content/booking";
import { serviceOptions, type BriefDraft } from "@/content/brief";
import { site } from "@/content/site";
import { clearBriefForBooking, loadBriefForBooking } from "@/lib/brief-handoff";
import BookingSection from "./BookingSection";
import CalBooking from "./CalBooking";
import ManualBooking from "./ManualBooking";
import "@/styles/booker.css";

const { consultation, replyWithin } = site;

function scrollTo(id: string) {
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
}

/**
 * The booking page in two steps: choose a meeting type, then pick a time in the inline Cal.com
 * booker. Links can preselect the meeting (?type=project-consultation) and the service question
 * (?service=ai). A brief sent from the Contact page prefills the booking questions.
 */
export default function BookingDesk() {
  const [type, setType] = useState(defaultMeetingType);
  const [ready, setReady] = useState(false);
  const [details, setDetails] = useState<Partial<BriefDraft> | null>(null);
  const [fromBrief, setFromBrief] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [call, setCall] = useState<CallRequest | null>(null);
  const live = Boolean(calcom.username) && !unavailable;

  // Read the presets once, after mount: the URL and sessionStorage don't exist on the server.
  useEffect(() => {
    const query = new URLSearchParams(location.search);
    const wanted = query.get("type");
    if (isMeetingType(wanted)) setType(wanted);
    const brief = loadBriefForBooking();
    const service = query.get("service");
    if (brief) {
      setDetails(brief);
      setFromBrief(true);
    } else if (service && serviceOptions.some((o) => o.id === service)) {
      setDetails({ services: [service] });
    }
    setReady(true);
  }, []);

  function choose(id: string) {
    setType(id);
    // Keep the choice in the address so the page can be shared or reloaded as it is.
    const url = new URL(location.href);
    url.searchParams.set("type", id);
    url.hash = "schedule";
    history.replaceState(history.state, "", url);
    scrollTo("schedule");
  }

  return (
    <>
      <BookingSection
        id="booking"
        label="Step 1 of 2"
        title="Choose your meeting."
        copy="Not sure which one? Start with the free discovery meeting. We’ll suggest a longer session if your project needs one."
        selected={type}
        onSelect={choose}
      />
      <section
        className={"ct-book" + (live ? " ct-book-live" : "")}
        id="schedule"
        aria-labelledby="schedule-title"
      >
        <div className="ct-book-head">
          <p className="dt-label">Step 2 of 2</p>
          <h2 id="schedule-title">Pick a time that suits you.</h2>
          <p className="dt-copy">
            {live
              ? "Choose a date and time. Cal.com emails your confirmation and a calendar invite with the Google Meet link."
              : `Pick a time that suits you, then add a few details about your project. We confirm the meeting by email within ${replyWithin}.`}
          </p>
          {live && fromBrief && (
            <p className="ct-cal-prefilled">
              We’ve filled in the details from your project brief. Check them before you confirm.
            </p>
          )}
          {unavailable && (
            <p className="ct-cal-down" role="alert">
              Online booking isn’t available right now. Request a time here and we’ll confirm it by
              email.
            </p>
          )}
          {!calcom.username && consultation.calendarUrl && (
            <a
              className="dt-underline"
              href={consultation.calendarUrl}
              target="_blank"
              rel="noopener"
            >
              Open the live calendar
            </a>
          )}
        </div>
        {!live ? (
          <ManualBooking
            call={call}
            setCall={setCall}
            onContinue={() => {
              scrollTo("brief");
              document
                .querySelector<HTMLInputElement>('#brief input[name="name"]')
                ?.focus({ preventScroll: true });
            }}
          />
        ) : ready ? (
          <CalBooking
            type={type}
            details={details}
            onUnavailable={() => setUnavailable(true)}
            onBooked={clearBriefForBooking}
          />
        ) : (
          <div className="ct-cal-stage">
            <p className="ct-cal-wait" role="status">
              Loading available times…
            </p>
            <div className="ct-cal-frame" />
          </div>
        )}
      </section>
      {!live && (
        // Without the live booker, a requested time is sent with a short brief.
        <section className="dt-contact" id="brief">
          <div>
            <p className="dt-label">Your details</p>
            <h2>Tell us about the meeting.</h2>
            <p className="dt-copy">
              Add a few details so we can prepare. We reply by email within {replyWithin} to
              confirm your time or suggest the closest alternative. Sending this carries no
              commitment.
            </p>
          </div>
          <div className="dt-form">
            <ProjectBrief
              standalone
              call={call}
              onClearCall={() => setCall(null)}
              onSent={() => setCall(null)}
            />
          </div>
        </section>
      )}
    </>
  );
}
