import { clamp, ease, element, elements, mix, resetOnAbort } from "./shared";

// The plates were rendered through the same orthographic camera. Their
// bevels overlap in projection, so the reveal is a consequence of moving
// the two physical parts, with no independent transition over the surface.
export function setupHero(signal: AbortSignal, schedule: () => void) {
  const sequence = element(".sequence"),
    frame = element(".frame"),
    opening = element(".opening"),
    title = element(".opening h1"),
    object = element(".syntax"),
    pitch = element(".home-pitch"),
    heading = element("h2", pitch),
    copy = element(".pitch-inner"),
    model = element(".product-model"),
    decks = elements(".product-deck"),
    chip = element(".product-chip"),
    base = element(".product-base");
  const gates = elements(".syntax .gate"),
    brackets = elements(".syntax .bracket"),
    labels = elements(".pitch-inner nav a"),
    descriptions = elements(".product-script p"),
    margins = elements(".opening .lede,.opening .bottom,.home-purpose");
  const painted = [
    opening,
    title,
    object,
    ...gates,
    ...brackets,
    pitch,
    heading,
    copy,
    model,
    ...decks,
    chip,
    base,
    ...margins,
  ];
  resetOnAbort(signal, painted, "style", "inert");
  resetOnAbort(signal, labels, "aria-current");
  resetOnAbort(signal, descriptions, "aria-hidden");
  resetOnAbort(signal, [sequence], "data-playing", "data-parted", "data-cleared");

  const landscape = matchMedia("(max-height: 565px), (max-width: 339px)");
  let width = 1,
    height = 1,
    span = 1,
    lift = 0,
    full = 1,
    zoom = 1,
    centerX = 0,
    centerY = 0;
  let active = false,
    progress = -1,
    step = -1,
    deckPosition = 0;
  let mx = 0,
    my = 0,
    x = 0,
    y = 0;

  function measure() {
    active = !landscape.matches;
    sequence.toggleAttribute("data-playing", active);
    if (!active) {
      for (const el of painted) {
        el.removeAttribute("style");
        el.inert = false;
      }
      for (const label of labels) label.removeAttribute("aria-current");
      for (const text of descriptions) text.removeAttribute("aria-hidden");
      sequence.removeAttribute("data-parted");
      sequence.removeAttribute("data-cleared");

      step = -1;
      return;
    }
    height = frame.clientHeight;
    width = frame.clientWidth;
    lift = height * 0.5 - object.offsetTop;
    span = Math.max(1, sequence.offsetHeight - height);
    // Keep the entire viewport inside the rails' unbroken middle 72%.
    full = Math.max(height * 2.64, width * 1.16);
    zoom = full / object.offsetWidth;
    centerX = width * 0.5 - (model.offsetLeft + model.offsetWidth * 0.5);
    centerY = height * 0.5 - (model.offsetTop + model.offsetHeight * 0.5);
    progress = -1;
  }
  if (matchMedia("(pointer: fine) and (hover: hover)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        if (!active || window.scrollY > height) return;
        mx = event.clientX / width - 0.5;
        my = event.clientY / height - 0.5;
        schedule();
      },
      { passive: true, signal },
    );
    document.documentElement.addEventListener(
      "pointerleave",
      () => {
        mx = my = 0;
        schedule();
      },
      { signal },
    );
  }
  function draw(scroll: number, dt: number) {
    if (!active) return;
    const raw = clamp(scroll / span),
      smoothing = 1 - Math.exp(-dt * 0.022);
    progress =
      progress < 0 || Math.abs(progress - raw) > 0.57 ? raw : mix(progress, raw, smoothing);
    if (Math.abs(progress - raw) < 0.00035) progress = raw;
    x = mix(x, mx, smoothing * 0.45);
    y = mix(y, my, smoothing * 0.45);

    const t = progress;
    if (t === 1 && scroll > span + height && step === 2 && sequence.hasAttribute("data-cleared"))
      return;
    const rise = ease(0.015, 0.177, t),
      depart = ease(0.006, 0.139, t),
      approach = ease(0.154, 0.327, t),
      part = ease(0.315, 0.54, t),
      settle = ease(0.382, 0.553, t);
    const parallax = (1 - rise) * Math.min(width, height) * 0.033;
    opening.inert = t > 0.14;
    pitch.inert = t < 0.536;
    sequence.toggleAttribute("data-parted", t >= 0.315);
    sequence.toggleAttribute("data-cleared", part === 1);
    if (part < 1) {
      title.style.transform = `translate3d(${-x * parallax * 0.5}px,${-height * 0.27 * depart}px,0) scale(${1 + 0.11 * depart})`;
      title.style.opacity = String(1 - depart);
      for (const el of margins) {
        el.style.opacity = String(1 - depart);
        el.style.translate = "0 " + depart * 35 + "px";
      }
      const scale = mix(1 + 0.48 * rise, zoom, approach);
      object.style.transform = `translate3d(${x * parallax}px,${y * parallax + rise * lift}px,0) rotate(${x * (1 - rise) * 3}deg) scale(${scale})`;
      // Account for both the diagonal and the depth of the exposed inner wall.
      const travel = (part * (width * 0.51 + height * 0.183 + full * 0.031)) / scale;
      gates.forEach((gate, i) => {
        const sign = i === 0 ? -1 : 1;
        gate.style.transform = travel ? `translate3d(${sign * travel}px,0,0)` : "";
        brackets[i].style.transform = approach
          ? `translateX(${sign * approach * 11}%) rotate(${sign * approach * 5}deg)`
          : "";
      });
    }

    // The chip stays aligned with the logo as the metal plates separate.
    // Only the top changes. The other layers stay in the same camera space.
    const entry = 1 - settle;
    // Finish the layer exchange even if a wheel or swipe stops in the middle.
    const target = t < 0.659 ? 0 : t < 0.818 ? 1 : 2;
    deckPosition =
      step < 0 || Math.abs(target - deckPosition) > 1.55
        ? target
        : mix(deckPosition, target, 1 - Math.exp(-dt * 0.009));
    if (Math.abs(deckPosition - target) < 0.002) deckPosition = target;
    const change = ease(0, 1, deckPosition) + ease(1, 2, deckPosition);
    if (deckPosition !== target) schedule();
    const exchange = Math.sin(Math.PI * (change % 1));
    const dock = ease(0.876, 0.991, t);
    const exit = ease(0, 1, (scroll - span) / height);
    const scale = 1 - 0.055 * exchange + 0.026 * dock;
    model.style.transform = `translate3d(${entry * centerX}px,${entry * centerY + height * exit * 0.14}px,0) scale(${mix(scale, 2.35, entry) - 0.18 * exit})`;
    chip.style.transform = `translateY(${mix(2.2 + 3.6 * exchange - 2.2 * dock, 4.4, entry)}%)`;
    base.style.transform = `translateY(${mix(19 + 4 * exchange - 13 * dock, 35, entry)}%)`;
    decks.forEach((deck, i) => {
      const distance = clamp(i - change, -1, 1);
      const weight = Math.abs(distance);
      deck.style.opacity = String(1 - ease(0.14, 0.86, weight));
      deck.style.transform = `translate3d(${distance * 11}%,${mix(-15 - 7 * weight + 9 * dock, -51, entry)}%,0) rotate(${distance * 6}deg) scale(${1 - weight * 0.075})`;
    });
    const reveal = ease(0.508, 0.565, t);
    heading.style.opacity = copy.style.opacity = String(reveal);
    heading.style.transform = `translateY(${(1 - reveal) * 38}px)`;
    copy.style.transform = `translateY(${(1 - reveal) * 66}px)`;
    const index = Math.round(change);
    if (index !== step) {
      step = index;
      labels.forEach((label, i) => {
        if (index === i) label.setAttribute("aria-current", "step");
        else label.removeAttribute("aria-current");
        descriptions[i].setAttribute("aria-hidden", String(i !== index));
      });
    }
    if (progress !== raw || (t < 0.18 && Math.abs(x - mx) + Math.abs(y - my) > 0.002)) schedule();
  }
  return { measure, draw };
}
