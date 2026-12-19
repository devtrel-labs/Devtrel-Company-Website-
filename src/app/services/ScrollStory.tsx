"use client";
import { useLayoutEffect } from "react";

function ramp(t: number, from: number, to: number) {
  const u = Math.min(1, Math.max(0, (t - from) / (to - from)));
  return u * u * (3 - 2 * u);
}
export default function ScrollStory() {
  useLayoutEffect(() => {
    const root = document.querySelector<HTMLElement>(".svc")!;
    const get = (s: string) => root.querySelector<HTMLElement>(s)!;
    const nav = get(".svc-nav"),
      menu = get(".burger"),
      hero = get(".svc-hero"),
      key = get(".svc-key"),
      opening = get(".svc-opening"),
      scope = get(".svc-scope"),
      end = get(".svc-end");
    const articles = Array.from(root.querySelectorAll<HTMLElement>(".svc-item"));
    const jumps = Array.from(root.querySelectorAll<HTMLElement>(".svc-index a"));
    let current = -1;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const sizes = matchMedia("(max-width: 760px), (max-aspect-ratio: 9/10)");
    let lastY = window.scrollY,
      frame = 0;
    const set = (el: HTMLElement, k: string, n: number) =>
      el.style.setProperty("--" + k, n.toFixed(5));
    const setMenu = (open: boolean) => {
      nav.classList.toggle("menu", open);
      menu.setAttribute("aria-expanded", String(open));
    };
    const toggle = () => setMenu(!nav.classList.contains("menu"));
    function close(e: Event) {
      if (e.target instanceof Element && !menu.contains(e.target)) setMenu(false);
    }
    function dismiss(e: KeyboardEvent) {
      if (e.key === "Escape" && nav.classList.contains("menu")) {
        setMenu(false);
        menu.focus();
      }
    }
    function paint() {
      frame = 0;
      const y = window.scrollY;
      const vh = mq.matches
        ? window.innerHeight
        : hero.firstElementChild!.clientHeight || window.innerHeight;
      const a = hero.getBoundingClientRect(),
        d = scope.getBoundingClientRect(),
        f = end.getBoundingClientRect();
      const bounds = articles.map((node) => node.getBoundingClientRect());
      const distance = Math.max(1, a.height - vh);
      const p = Math.max(0, Math.min(1, -a.top / distance));
      const reduced = mq.matches;
      const exp = ramp(p, 0.1, 0.76),
        press = ramp(p, 0, 0.075) * (1 - ramp(p, 0.075, 0.17));
      const intro = 1 - ramp(p, 0.025, 0.32),
        unfold = ramp(p, 0.34, 0.76);
      const entering = ramp(1 - d.top / vh, 0, 0.7);
      const finish = ramp(1 - f.top / vh, 0.1, 0.8);
      const small = sizes.matches;
      const height = vh,
        width = a.width;
      const initial = small
        ? Math.min(0.95 * width, 0.5 * height)
        : Math.min(0.55 * width, 0.68 * height);
      const exploded = small
        ? Math.min(width * 0.67, height * 0.298)
        : Math.min(width * 0.342, height * 0.44);
      set(hero, "intro", intro);
      set(hero, "show", unfold);
      set(hero, "exp", exp);
      set(hero, "press", press);
      const yStart = small ? 0.5 : Math.min(0.633, 0.355 + (0.195 * width) / height);
      const yEnd = small ? 0.64 : 0.536;
      const xStart = 0.5,
        xEnd = small ? 0.278 : 0.52;
      const size = initial * (1 - exp) + exploded * exp;
      hero.style.setProperty("--key-size", size.toFixed(2) + "px");
      hero.style.setProperty(
        "--key-top",
        ((yStart + (yEnd - yStart) * exp) * height).toFixed(2) + "px",
      );
      hero.style.setProperty(
        "--key-left",
        ((xStart + (xEnd - xStart) * exp) * width).toFixed(2) + "px",
      );
      key.inert = !reduced && p > 0.33;
      opening.inert = !reduced && p > 0.33;
      set(scope, "enter", reduced ? 1 : entering);
      set(end, "finish", reduced ? 1 : finish);
      let active = 0;
      for (const [i, b] of bounds.entries()) {
        if (b.top < vh * 0.55) active = i;
        const phase = ramp(1 - b.top / vh, 0.2, 0.91);
        if (b.bottom >= 0 && b.top <= vh) set(articles[i], "p", reduced ? 1 : phase);
      }
      if (current !== active) {
        jumps[current]?.removeAttribute("aria-current");
        jumps[active]?.setAttribute("aria-current", "location");
        current = active;
      }
      nav.classList.toggle("solid", y > 50);
      if (y < 56 || lastY - y > 3 || nav.matches(":focus-within") || reduced)
        nav.classList.remove("away");
      else if (y - lastY > 3 && y > 130 && !nav.classList.contains("menu"))
        nav.classList.add("away");
      if (Math.abs(y - lastY) > 3) lastY = y;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function aim(e: PointerEvent) {
      if (e.pointerType !== "mouse" || mq.matches) return;
      const box = key.getBoundingClientRect();
      set(key, "tx", (e.clientX - box.left) / box.width - 0.5);
      set(key, "ty", (e.clientY - box.top) / box.height - 0.5);
    }
    function home() {
      set(key, "tx", 0);
      set(key, "ty", 0);
    }
    const ab = new AbortController(),
      { signal } = ab;
    menu.addEventListener("click", toggle, { signal });
    document.addEventListener("click", close, { signal });
    document.addEventListener("keydown", dismiss, { signal });
    key.addEventListener("pointermove", aim, { signal });
    key.addEventListener("pointerleave", home, { signal });
    nav.addEventListener("focusin", () => nav.classList.remove("away"), { signal });
    window.addEventListener("scroll", schedule, { signal, passive: true });
    window.addEventListener("resize", schedule, { signal, passive: true });
    window.addEventListener("pageshow", schedule, { signal });
    mq.addEventListener("change", schedule, { signal });
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    root.classList.add("svc-ready");
    paint();
    return () => {
      ab.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      root.classList.remove("svc-ready");
    };
  }, []);
  return null;
}
