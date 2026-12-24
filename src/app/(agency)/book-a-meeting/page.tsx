import { preconnect } from "react-dom";
import { meta, Book, Intro, Notes, Questions } from "@/components/agency/Book";
import Art from "@/components/agency/Art";
import BookingDesk from "@/components/booking/BookingDesk";
import { calcom } from "@/content/booking";
import { presales } from "@/content/faq";
import { site } from "@/content/site";

export const metadata = meta(
  "Book a meeting",
  "Book a free 30-minute discovery meeting, a project consultation or a technical meeting with Devtrel’s engineers. Pick a time in your own time zone; every meeting runs on Google Meet.",
);

const next = [
  {
    name: "A calendar invite",
    description:
      "As soon as you book, you get a confirmation email and a calendar invite with the Google Meet link. Reschedule or cancel from that email at any time.",
  },
  {
    name: "We read before we meet",
    description:
      "The engineer joining your meeting reads your answers first, so the time goes on your project instead of introductions.",
  },
  {
    name: "A clear next step",
    description: `You leave with a suggested first step and what it would involve. If you need anything after the meeting, we reply within ${site.replyWithin}.`,
  },
];

export default function BookACall() {
  if (calcom.username) preconnect(calcom.origin);
  return (
    <Book
      active="Book a meeting"
      invite="Prefer to start in writing?"
      action="Send a project brief"
      href="/contact#brief"
    >
      <Intro
        label="Book a meeting"
        title="Talk to the team behind the work."
        copy="Two quick steps: choose the meeting that fits where you are, then pick a time in your own time zone. You get a calendar invite with a Google Meet link straight away."
        href="#booking"
        cta="Choose a meeting"
        secondary={{ href: "/contact#brief", label: "Prefer to write? Send a project brief" }}
      >
        <Art name="contact" />
      </Intro>
      <BookingDesk />
      <Notes label="After you book" title="What happens next" items={next} id="next" />
      <Questions id="faq" title="Before you book" items={presales} />
    </Book>
  );
}
