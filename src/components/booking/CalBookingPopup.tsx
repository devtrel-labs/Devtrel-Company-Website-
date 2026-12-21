"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { calcom, calLinkOf, type BookingEvent } from "@/content/booking";
import { calFailed, calLoaded, calNamespace, failedEvent, readyEvent } from "@/lib/cal-embed";

// Cal.com "popup via element click": the trigger carries data-cal-link, data-cal-namespace and
// data-cal-config, and Cal.com's embed.js opens its own modal (close button, backdrop, Escape,
// mobile layout) for any click on such an element. The visitor stays on the page.
//
// embed.js is loaded once per page, when a trigger comes near the viewport or is hovered or
// focused. The popup namespace and its theme are set up once, however many triggers render.
// A click that lands before embed.js has run is queued as a modal instruction instead, which
// Cal.com replays as soon as it loads.

const config = JSON.stringify({ layout: "month_view" });
let started = false;

function start() {
  const cal = calNamespace(calcom.embedScript, calcom.popupNamespace, calcom.origin);
  if (!started) {
    started = true;
    cal("ui", {
      theme: "light",
      cssVarsPerTheme: { light: calcom.brand },
      hideEventTypeDetails: false,
      layout: "month_view",
    });
  }
  return cal;
}

export default function CalBookingPopup({
  event,
  className = "primary",
  children,
}: {
  event: BookingEvent;
  className?: string;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [state, setState] = useState<"idle" | "opening" | "failed">("idle");
  const calLink = calLinkOf(event.url);

  // Start loading the embed shortly before the button is needed.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          start();
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    const ready = () => setState((s) => (s === "opening" ? "idle" : s));
    const failed = () => setState((s) => (s === "opening" ? "failed" : s));
    window.addEventListener(readyEvent, ready);
    window.addEventListener(failedEvent, failed);
    return () => {
      observer.disconnect();
      window.removeEventListener(readyEvent, ready);
      window.removeEventListener(failedEvent, failed);
    };
  }, []);

  return (
    <>
      <a
        ref={ref}
        href={event.url}
        className={className}
        data-cal-link={calLink}
        data-cal-namespace={calcom.popupNamespace}
        data-cal-origin={calcom.origin}
        data-cal-config={config}
        aria-haspopup="dialog"
        aria-busy={state === "opening" || undefined}
        onPointerEnter={start}
        onFocus={start}
        onClick={(e) => {
          // The link is only the no-JavaScript fallback: never leave the page.
          e.preventDefault();
          const cal = start();
          if (calLoaded(calcom.embedScript)) return; // embed.js opens the modal itself.
          if (calFailed(calcom.embedScript)) return setState("failed");
          if (state === "opening") return;
          setState("opening");
          cal("modal", { calLink, config: JSON.parse(config), calOrigin: calcom.origin });
        }}
      >
        {state === "opening" ? "Opening the calendar…" : (children ?? event.label)}
      </a>
      {state === "failed" && (
        <p className="bk-down" role="alert">
          The booking calendar didn’t load.{" "}
          <a href={event.url} target="_blank" rel="noopener">
            Open the {event.title} booking page
          </a>
          .
        </p>
      )}
    </>
  );
}
