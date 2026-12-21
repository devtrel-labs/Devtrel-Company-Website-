import { bookingEvents } from "@/content/booking";
import BookingCard from "./BookingCard";
import "@/styles/booking.css";

/** The three Cal.com meeting types as cards. Each button opens that event in a Cal.com popup. */
export default function BookingSection({
  id = "booking",
  label = "Book a meeting",
  title = "Choose the conversation you need.",
  copy = "Pick a meeting, then a date and time in your own time zone. Cal.com sends the confirmation and a calendar invite with the Google Meet link.",
  tone = "",
}: {
  id?: string;
  label?: string;
  title?: string;
  copy?: string;
  /** "dark" for an ink background. */
  tone?: "" | "dark";
}) {
  const titleId = id + "-title";
  return (
    <section
      className={"bk-section" + (tone ? " bk-" + tone : "")}
      id={id}
      aria-labelledby={titleId}
    >
      <div className="bk-head">
        <p className="bk-label">{label}</p>
        <h2 id={titleId}>{title}</h2>
        <p className="bk-copy">{copy}</p>
      </div>
      <div className="bk-grid">
        {bookingEvents.map((event, i) => (
          <BookingCard key={event.id} event={event} index={i} />
        ))}
      </div>
      <p className="bk-note">
        Reschedule or cancel any time from the link in your confirmation email.
      </p>
    </section>
  );
}
