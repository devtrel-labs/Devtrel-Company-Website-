import { sequence } from "./sequence";
import { clamp, element, elements, smooth, type Chapter, type Draw } from "./timeline";

export function mountProcess({ section, signal, seek, follow }: Chapter): Draw {
  const markers = elements(section, ".make-markers button");
  const slides = elements(section, "article").map((article) => ({
    article,
    object: element(article, "figure"),
    copy: element(article, ".make-caption"),
  }));
  const count = slides.length;
  markers.forEach((button, i) => {
    button.addEventListener("click", () => seek((i + 0.5) / count), { signal });
  });

  let current = -1;
  return (progress, approach) => {
    const cursor = follow(progress * count, count, 0.24);
    const active = Math.min(count - 1, Math.floor(cursor));
    if (active !== current) {
      current = active;
      markers.forEach((marker, i) => {
        marker.setAttribute("aria-pressed", String(i === active));
        slides[i].article.setAttribute("aria-hidden", String(i !== active));
      });
    }
    const enter = 1 - smooth(0.18, 1, approach);
    slides.forEach(({ object, copy }, i) => {
      const delta = cursor - (i + 0.5);
      const exit = smooth(0.26, 0.74, Math.abs(delta));
      const dir = Math.sign(delta);
      const move = dir * exit;
      const drift = Math.min(0.3, Math.max(-0.3, delta));
      object.style.opacity = String(1 - smooth(0.03, 0.97, exit));
      object.style.transform = `translate3d(${8 * exit}%,${18 * enter - 5 * drift - 50 * move}%,0) rotate(${-9 * enter + 3 * drift + 13 * move}deg) scale(${1 - 0.18 * exit - 0.14 * enter + 0.043 * drift})`;
      copy.style.opacity = String(1 - smooth(0.04, 0.56, exit));
      copy.style.transform = `translate3d(0,${-dir * 32 * exit}%,0)`;
    });
  };
}

export function mountHandoff({ section, signal, seek, follow }: Chapter): Draw {
  const visual = element(section, ".case-visual");
  const frame = sequence(visual, "folio", signal);
  const points = element(visual, ".case-points");
  const pins = elements(points, "button");
  const rows = elements(section, ".case-list article");
  const targets = [0.405, 0.655, 0.905];
  const buttons = rows.map((row, i) => {
    const show = () => seek(targets[i]);
    const button = element(row, "button");
    button.addEventListener("click", show, { signal });
    pins[i].addEventListener("click", show, { signal });
    return button;
  });
  signal.addEventListener(
    "abort",
    () => {
      points.inert = false;
      buttons.forEach((button, i) => {
        button.removeAttribute("aria-expanded");
        pins[i].removeAttribute("aria-pressed");
        element(rows[i], "div").removeAttribute("aria-hidden");
      });
    },
    { once: true },
  );
  let current = -1;

  return (progress, approach) => {
    const open = smooth(0, 0.315, progress);
    frame(Math.round(35 * open));
    const focus = smooth(0.23, 0.427, progress);
    const entry = 1 - smooth(0.1, 0.98, approach);
    const cursor = follow(clamp((progress - 0.28) / 0.72) * 3, 3, 0.19);
    const index = Math.min(2, Math.floor(cursor));
    const pan = 2.6 - 5 * smooth(0.82, 1.18, cursor) + 2 * smooth(1.82, 2.18, cursor);
    visual.style.transform = `translate3d(${focus * pan}%, ${entry * 10 - 2.6 * focus}%, 0) rotate(${-7 * entry}deg) scale(${0.89 + 0.07 * open + 0.085 * focus - 0.14 * entry})`;
    points.style.opacity = String(smooth(0.294, 0.356, progress));
    points.inert = progress < 0.33;
    if (current === index) return;
    current = index;
    rows.forEach((row, i) => {
      pins[i].setAttribute("aria-pressed", String(index === i));
      buttons[i].setAttribute("aria-expanded", String(index === i));
      element(row, "div").setAttribute("aria-hidden", String(i !== index));
    });
  };
}
