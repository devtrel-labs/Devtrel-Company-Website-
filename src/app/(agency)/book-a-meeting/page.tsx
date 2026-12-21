import { meta, Book, Intro, Questions } from "@/components/agency/Book";
import Art from "@/components/agency/Art";
import BookingSection from "@/components/booking/BookingSection";
import { presales } from "@/content/faq";

export const metadata = meta(
  "Book a meeting",
  "Book a free discovery call, a project consultation or a technical meeting with Devtrel. Choose a time in your own time zone. Every meeting runs on Google Meet.",
);

export default function BookAMeeting() {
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
        copy="Choose the meeting that fits where you are: a free first conversation, a deeper project consultation or a technical session with our engineers. Pick a time in your own time zone without leaving this page."
        href="#booking"
        cta="Choose a meeting"
        secondary={{ href: "/contact#brief", label: "Send a project brief instead" }}
      >
        <Art name="contact" />
      </Intro>
      <BookingSection title="Which conversation do you need?" />
      <Questions id="faq" title="Before you book" items={presales} />
    </Book>
  );
}
