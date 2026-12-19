"use client";

import { useLayoutEffect } from "react";
import { element, timeline } from "./timeline";
import { mountHandoff, mountProcess } from "./process-motion";
import { mountFAQ } from "./faq-motion";

function start(plain: boolean, fullFAQ: boolean) {
  const controller = new AbortController();
  const { signal } = controller;
  const chapters: ReturnType<typeof timeline>[] = [];
  let frame = 0;

  function update() {
    frame = 0;
    const y = window.scrollY;
    for (const chapter of chapters) chapter.update(y);
  }
  function schedule() {
    if (!frame && !signal.aborted) frame = requestAnimationFrame(update);
  }
  function measure() {
    if (signal.aborted) return;
    for (const chapter of chapters) chapter.measure();
    schedule();
  }

  const handoff = element(document, "#handoff");
  if (!plain) {
    chapters.push(timeline(element(document, "#process"), mountProcess, signal, schedule));
    chapters.push(timeline(handoff, mountHandoff, signal, schedule));
  }
  if (!plain || fullFAQ) {
    chapters.push(timeline(element(document, "#faq"), mountFAQ, signal, schedule));
  }

  const observer = new ResizeObserver(measure);
  if (chapters.length) {
    observer.observe(document.body);
    for (const chapter of chapters) observer.observe(chapter.section);
    window.addEventListener("scroll", schedule, { passive: true, signal });
    window.addEventListener("pageshow", measure, { signal });
    window.addEventListener("resize", measure, { signal });
    void document.fonts.ready.then(measure);
    measure();
  }
  return () => {
    controller.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

export default function ChapterMotion() {
  useLayoutEffect(() => {
    const plain = window.matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 549px), (max-height: 614px) and (max-width: 760px), (max-width: 344px), (max-width: 760px) and (orientation: landscape)",
    );
    const fullFAQ = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 535px) and (min-width: 315px)",
    );
    let stop = start(plain.matches, fullFAQ.matches);
    function restart() {
      stop();
      stop = start(plain.matches, fullFAQ.matches);
    }
    plain.addEventListener("change", restart);
    fullFAQ.addEventListener("change", restart);
    return () => {
      plain.removeEventListener("change", restart);
      fullFAQ.removeEventListener("change", restart);
      stop();
    };
  }, []);
  return null;
}
