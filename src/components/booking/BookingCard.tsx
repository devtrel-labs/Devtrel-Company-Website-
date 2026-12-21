import type { BookingEvent } from "@/content/booking";
import CalBookingPopup from "./CalBookingPopup";

const icons: Record<BookingEvent["icon"], string> = {
  // Speech bubbles: a first conversation.
  discovery:
    "M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm15 4a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-1v3l-4-3h-3",
  // Stacked layers: scope and planning.
  project: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
  // Angle brackets: engineering.
  technical: "m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16",
};

function duration({ minutes, otherMinutes }: BookingEvent) {
  const main = minutes + " min";
  if (!otherMinutes?.length) return main;
  const others = [...otherMinutes].sort((a, b) => a - b).map(String);
  const last = others.pop();
  return `${main} · also ${others.length ? others.join(", ") + " or " : ""}${last}`;
}

export default function BookingCard({
  event,
  index,
  level = 3,
}: {
  event: BookingEvent;
  index: number;
  level?: 2 | 3;
}) {
  const Heading = level === 2 ? "h2" : "h3";
  const titleId = "bk-" + event.id;
  return (
    <article className="bk-card" aria-labelledby={titleId}>
      <div className="bk-card-top">
        <span className="bk-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <path d={icons[event.icon]} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span className="bk-index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <Heading id={titleId}>{event.title}</Heading>
      <p className="bk-meta">
        <span>{duration(event)}</span>
        {event.free && <span className="bk-free">Free</span>}
        <span>Google Meet</span>
      </p>
      <p className="bk-description">{event.description}</p>
      <div className="bk-action">
        <CalBookingPopup event={event} className="primary bk-button" />
      </div>
    </article>
  );
}
