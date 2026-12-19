import { clamp, ease, element, elements, mix, resetOnAbort } from "./shared";

export function setupStudio(signal: AbortSignal) {
  const editorial = element(".editorial"),
    wide = element(".wide img"),
    corner = element(".inset img"),
    inset = element(".inset");
  const container = element(".wide");
  const device = element(".quality-device");
  resetOnAbort(signal, [device], "style");
  let deviceY = 0;
  resetOnAbort(signal, [container, wide, inset, corner], "style");
  let start = 0,
    sectionHeight = 0,
    h = 1;

  const animations: Animation[] = [];
  const intro = new IntersectionObserver(
    (entries) => {
      if (signal.aborted) return;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        animations.push(
          entry.target.animate(
            [
              { opacity: 0, transform: "translateY(38px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 850, easing: "cubic-bezier(.19,1,.22,1)" },
          ),
        );
        intro.unobserve(entry.target);
      }
    },
    { threshold: 0.12 },
  );
  elements(".studio-head p,.studio-body>p,.studio-body>div,.end-copy").forEach((el) =>
    intro.observe(el),
  );
  signal.addEventListener(
    "abort",
    () => {
      intro.disconnect();
      for (const animation of animations) animation.cancel();
    },
    { once: true },
  );

  function measure(height: number) {
    h = height;
    deviceY = element(".quality-rig").getBoundingClientRect().top + window.scrollY;
    start = editorial.getBoundingClientRect().top + window.scrollY;
    sectionHeight = editorial.offsetHeight;
  }
  function draw(y: number) {
    const angle = ease(0, 1, (y - deviceY + h) / (h * 0.49));
    device.style.transform = `translateY(${15 * (1 - angle)}%) rotate(${(angle - 1) * 8}deg) scale(${0.87 + angle * 0.13})`;
    const t = clamp((y - start + h) / (sectionHeight + h));
    if (t === 0 || t === 1) return;
    const rise = 1 - ease(0, 0.32, t);
    container.style.clipPath = "inset(0 " + rise * 16 + "% " + rise * 18 + "% 0)";
    inset.style.clipPath = "inset(" + 100 * (1 - ease(0.21, 0.45, t)) + "% 0 0 0)";
    wide.style.transform = "translate3d(0," + mix(-5.4, 5.4, t) + "%,0) scale(1.115)";
    corner.style.transform = "translate3d(0," + mix(-8, 8, t) + "%,0) scale(1.18)";
    inset.style.translate = "0 " + mix(10, -6, t) + "%";
  }
  return { measure, draw };
}
