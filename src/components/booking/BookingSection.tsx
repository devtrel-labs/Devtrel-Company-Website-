import { bookingEvents } from "@/content/booking";
import BookingCard from "./BookingCard";
import "@/styles/booking.css";

/**
 * The three meeting types as cards. On the home page each card links to the booking page with
 * that meeting chosen. On the booking page, `onSelect` turns the cards into the meeting choice.
 */
export default function BookingSection({
  id = "booking",
  label = "Book a meeting",
  title = "Choose the conversation you need.",
  copy = "Pick a meeting, then a date and time in your own time zone. Cal.com sends the confirmation and a calendar invite with the Google Meet link.",
  tone = "",
  selected,
  onSelect,
}: {
  id?: string;
  label?: string;
  title?: string;
  copy?: string;
  /** "dark" for an ink background. */
  tone?: "" | "dark";
  selected?: string;
  onSelect?: (id: string) => void;
}) {
  const titleId = id + "-title";
  const cards = bookingEvents.map((event, i) => (
    <BookingCard
      key={event.id}
      event={event}
      index={i}
      selected={selected === event.id}
      onSelect={onSelect}
    />
  ));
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
      {onSelect ? (
        <div className="bk-grid" role="group" aria-labelledby={titleId}>
          {cards}
        </div>
      ) : (
        <div className="bk-grid">{cards}</div>
      )}
      <p className="bk-note">
        Reschedule or cancel any time from the link in your confirmation email.
      </p>
    </section>
  );
}
