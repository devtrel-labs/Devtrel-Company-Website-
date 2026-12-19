import { clamp, element, elements, mix, resetOnAbort } from "./shared";

export function setupNavigation(signal: AbortSignal, reduced: boolean) {
  const mast = element(".mast");
  const burger = element<HTMLButtonElement>(".burger");
  resetOnAbort(signal, [mast], "class");
  resetOnAbort(signal, [burger], "aria-expanded");
  let lastY = 0;
  let trip = 0;

  function mobileMenu(open: boolean) {
    mast.classList.toggle("menu", open);
    burger.setAttribute("aria-expanded", String(open));
  }
  burger.addEventListener("click", () => mobileMenu(!mast.classList.contains("menu")), { signal });
  mast
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => mobileMenu(false), { signal }));
  document.addEventListener("devtrel:dialog", () => mobileMenu(false), { signal });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") mobileMenu(false);
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.target instanceof Node && !mast.contains(e.target)) mobileMenu(false);
    },
    { signal },
  );
  mast.addEventListener("focusin", () => mast.classList.remove("away"), { signal });

  function update(y: number, height: number, jumping = false) {
    if (!jumping && Math.abs(y - lastY) <= 3 && y > 6) return;
    if (!mast.classList.contains("menu")) {
      mast.classList.toggle(
        "away",
        y > height * 0.068 && (jumping || y >= lastY) && !mast.querySelector(":focus-visible"),
      );
    }
    mast.classList.toggle("solid", y > height * 0.12);
    lastY = y;
  }

  // A direct link follows the same camera path as scrolling. Any manual input
  // immediately takes back control, without preventing native wheel/touch.
  function interrupt() {
    if (trip) cancelAnimationFrame(trip);
    trip = 0;
  }
  signal.addEventListener("abort", interrupt, { once: true });
  for (const event of ["wheel", "touchstart", "pointerdown", "keydown"]) {
    window.addEventListener(event, interrupt, { signal, passive: true });
  }
  function go(destination: () => number, duration: number) {
    interrupt();
    if (reduced) {
      window.scrollTo({ top: destination(), behavior: "instant" });
      return;
    }
    const origin = window.scrollY,
      started = performance.now();
    const total = Math.min(
      duration,
      360 + (Math.abs(origin - destination()) / Math.max(window.innerHeight, 1)) * 495,
    );
    function step(now: number) {
      if (signal.aborted) return;
      const t = clamp((now - started) / total);
      window.scrollTo({
        top: mix(origin, destination(), t * t * (3 - 2 * t)),
        behavior: "instant",
      });
      trip = t < 1 ? requestAnimationFrame(step) : 0;
    }
    trip = requestAnimationFrame(step);
  }
  for (const link of elements<HTMLAnchorElement>('a[href^="#"]:not(.skip)')) {
    const hash = link.hash;
    const target = document.getElementById(hash.slice(1));
    if (!target) continue;
    link.addEventListener(
      "click",
      (event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.defaultPrevented
        )
          return;
        event.preventDefault();
        if (location.hash !== hash) history.pushState(null, "", hash);
        go(
          () => (hash === "#top" ? 0 : target.getBoundingClientRect().top + window.scrollY),
          hash === "#start" ? 1170 : 940,
        );
      },
      { signal },
    );
  }

  function jump(y: number) {
    interrupt();
    // An initial deep link may arrive before the first scroll event.
    update(y, window.innerHeight, true);
    window.scrollTo({ top: y, behavior: "instant" });
  }
  return {
    update,
    go,
    jump,
    interrupt,
    get moving() {
      return !!trip;
    },
  };
}

export type Navigation = ReturnType<typeof setupNavigation>;
