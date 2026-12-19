"use client";
import { useLayoutEffect } from "react";
import { setupNavigation } from "@/components/motion/navigation";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
export default function Motion() {
  useLayoutEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    function mount() {
      const ac = new AbortController(),
        { signal } = ac;
      const nav = setupNavigation(signal, media.matches);
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      const head = document.querySelector<HTMLElement>(".mast")!;
      let frame = 0;
      function update() {
        frame = 0;
        const h = window.innerHeight,
          y = window.scrollY;
        const bounds = sections.map((el) => el.getBoundingClientRect());
        const total = document.documentElement.scrollHeight - h;
        nav.update(y, h);
        head.classList.toggle("dt-fixed", y > 22);
        head.style.setProperty("--read", String(clamp(y / Math.max(1, total))));
        sections.forEach((el, i) => {
          const b = bounds[i];
          const distance =
            el.dataset.scene === "pin"
              ? Math.max(b.height - h, h * 0.15)
              : Math.min(b.height * 0.92, h * 0.9);
          const t = el.dataset.scene === "pin" ? -b.top / distance : (h * 0.95 - b.top) / distance;
          const p = media.matches ? 1 : clamp(t);
          el.style.setProperty("--progress", p.toFixed(4));
          el.style.setProperty(
            "--reveal",
            String(media.matches ? 1 : clamp((h - b.top) / (h * 0.37))),
          );
          const deck = el.querySelector<HTMLImageElement>("img[data-folio]");
          if (deck && b.bottom > 0 && b.top < h) {
            const index = Math.round(p * 35);
            const src = "/story/folio/" + String(index).padStart(3, "0") + ".webp";
            if (deck.getAttribute("src") !== src) deck.src = src;
          }
        });
      }
      const schedule = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      const observer = new ResizeObserver(schedule);
      observer.observe(document.body);
      window.addEventListener("scroll", schedule, { passive: true, signal });
      window.addEventListener("resize", schedule, { signal });
      window.addEventListener("pageshow", schedule, { signal });
      update();
      return () => {
        ac.abort();
        observer.disconnect();
        if (frame) cancelAnimationFrame(frame);
      };
    }
    let stop = mount();
    const reconfigure = () => {
      stop();
      stop = mount();
    };
    media.addEventListener("change", reconfigure);
    return () => {
      media.removeEventListener("change", reconfigure);
      stop();
    };
  }, []);
  return null;
}
