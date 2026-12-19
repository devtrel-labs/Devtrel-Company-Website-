"use client";

import { useEffect } from "react";
import { setupFooter } from "./footer";
import { setupHero } from "./hero";
import { setupMedia } from "./media";
import { setupNavigation } from "./navigation";
import { setupServices } from "./services";
import { clamp, element, elements } from "./shared";
import { setupStudio } from "./studio";

function install(reduced: boolean, initial = false) {
  const controller = new AbortController();
  const { signal } = controller;
  const frame = element(".frame");
  let request = 0,
    previousTime = 0,
    height = 1;

  const nav = setupNavigation(signal, reduced);
  setupMedia(signal);
  const services = setupServices(signal, reduced, nav);
  const hero = reduced ? undefined : setupHero(signal, schedule);
  const studio = reduced ? undefined : setupStudio(signal);
  const footer = reduced ? undefined : setupFooter(signal);

  // Share a single frame callback. Only the easing camera can keep it running
  // between native input events.
  function schedule() {
    if (!request && !signal.aborted) request = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    request = 0;
    if (signal.aborted) return;
    const y = Math.max(0, window.scrollY);
    nav.update(y, height);
    if (reduced) return;
    const dt = clamp(now - previousTime, 4, 65);
    previousTime = now;
    hero?.draw(y, dt);
    services.draw(y);
    studio?.draw(y);
    footer?.draw(y);
  }
  function measure() {
    if (signal.aborted) return;
    height = Math.max(1, reduced ? window.innerHeight : frame.clientHeight);
    hero?.measure();
    services.measure(frame.clientWidth, height);
    studio?.measure(height);
    footer?.measure(height);
    schedule();
  }
  const resize = new ResizeObserver(measure);
  for (const node of elements(".frame,.services-pin,.ask-story,.studio,.make-story,.case-story")) {
    resize.observe(node);
  }
  window.addEventListener("scroll", schedule, { signal, passive: true });
  window.addEventListener("resize", measure, { signal });
  window.addEventListener("pageshow", measure, { signal });
  void document.fonts.ready.then(measure);
  measure();

  // The browser resolves the fragment against the unpinned server markup.
  // Align once after the scroll chapters have their final heights. Service
  // slugs have their own controller and history restoration stays native.
  const id = location.hash.slice(1);
  const anchor = initial && id ? document.getElementById(id) : null;
  if (
    anchor?.matches("main > section, .product-stop") &&
    performance
      .getEntriesByType("navigation")
      .every((entry) => (entry as PerformanceNavigationTiming).type !== "back_forward")
  ) {
    const align = requestAnimationFrame(() => {
      if (location.hash.slice(1) === id && !nav.moving) {
        nav.jump(window.scrollY + anchor.getBoundingClientRect().top);
      }
    });
    signal.addEventListener("abort", () => cancelAnimationFrame(align), { once: true });
  }

  return () => {
    resize.disconnect();
    if (request) cancelAnimationFrame(request);
    controller.abort();
  };
}

export default function MotionController() {
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = install(preference.matches, true);
    function change() {
      stop();
      stop = install(preference.matches);
    }
    preference.addEventListener("change", change);
    return () => {
      preference.removeEventListener("change", change);
      stop();
    };
  }, []);
  return null;
}
