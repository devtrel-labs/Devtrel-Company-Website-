export const clamp = (value: number) => Math.max(0, Math.min(value, 1));

export function smooth(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function element<T extends Element = HTMLElement>(root: ParentNode, selector: string) {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error("Missing chapter element: " + selector);
  return node;
}

export function elements<T extends Element = HTMLElement>(root: ParentNode, selector: string) {
  return Array.from(root.querySelectorAll<T>(selector));
}

export type Draw = (progress: number, approach: number) => void;
export type Chapter = {
  section: HTMLElement;
  signal: AbortSignal;
  seek: (progress: number, animate?: boolean) => void;
  follow: (raw: number, count: number, margin: number) => number;
};

export function timeline(
  section: HTMLElement,
  mount: (context: Chapter) => Draw,
  signal: AbortSignal,
  schedule: () => void,
) {
  const stage = element(section, ":scope > div");
  let start = 0,
    span = 1,
    height = 0;
  let clock: { x: number; time: number } | undefined;

  function measure() {
    start = section.getBoundingClientRect().top + window.scrollY;
    height = stage.offsetHeight;
    span = Math.max(1, section.offsetHeight - height);
  }

  function seek(progress: number, animate = true) {
    window.scrollTo({
      top: start + clamp(progress) * span,
      behavior: animate ? "smooth" : "instant",
    });
  }

  // Ease the artwork independently so a paused scroll always lands on readable text.
  function follow(raw: number, count: number, margin: number) {
    const index = Math.min(count - 1, Math.floor(raw));
    const target = index + margin + (1 - 2 * margin) * (raw - index);
    const time = performance.now();
    let x = target;
    if (clock && Math.abs(clock.x - target) < 1.34) {
      const delta = Math.min(34, time - clock.time);
      const rate = Math.floor(clock.x) !== index ? 126 : 84;
      x += (clock.x - target) * Math.exp(-delta / rate);
      if (Math.abs(target - x) > 0.0006) schedule();
      else x = target;
    }
    clock = { x, time };
    return x;
  }

  section.classList.add("scrub");
  const draw = mount({ section, signal, follow, seek });
  draw(0, 1);

  function update(y: number) {
    const offset = y - start;
    if (offset < -1.2 * height || offset > span + 1.2 * height) {
      clock = undefined;
      return;
    }
    draw(clamp(offset / span), clamp((offset + height) / height));
  }

  signal.addEventListener(
    "abort",
    () => {
      section.classList.remove("scrub");
      // No initial inline styles are specified by the chapter components.
      section.querySelectorAll("[style]").forEach((node) => node.removeAttribute("style"));
      section.querySelectorAll(".on-stage").forEach((node) => node.classList.remove("on-stage"));
      section
        .querySelectorAll("article, figure, .ask-copy p")
        .forEach((node) => node.removeAttribute("aria-hidden"));
    },
    { once: true },
  );

  return { section, measure, update };
}
