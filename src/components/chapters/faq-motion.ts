import { clamp, element, elements, smooth, type Chapter, type Draw } from "./timeline";

export function mountFAQ({ section, signal, follow, seek }: Chapter): Draw {
  const stories = elements(section, ".ask-scene").map((scene) => ({
    scene,
    art: element(scene, ".ask-object"),
    copy: element(scene, ".ask-copy"),
    question: element(scene, "h3"),
    answer: element(scene, "p"),
  }));
  const buttons = elements(section, ".ask-index button");
  const counter = element(section, ".ask-count b");
  const previous = element(section, "[data-prev]");
  const next = element(section, "[data-next]");
  const reveal = element(section, "[data-reveal]");
  const status = element(section, ".ask-sr");
  const count = stories.length;
  let current = -1;
  let answered = false;

  // All controls seek the native scroll timeline. Skip long journeys between distant questions.
  function goTo(index: number, answer = false) {
    seek((index + (answer ? 0.54 : 0.105)) / count, Math.abs(index - current) < 2);
  }

  previous.addEventListener(
    "click",
    () => {
      if (current > 0) goTo(current - 1);
    },
    { signal },
  );
  next.addEventListener(
    "click",
    () => {
      if (current < count - 1) goTo(current + 1);
      else
        (section.nextElementSibling ?? document.querySelector("footer"))?.scrollIntoView({
          behavior: "smooth",
        });
    },
    { signal },
  );
  reveal.addEventListener("click", () => goTo(current, !answered), { signal });
  buttons.forEach((button, i) => button.addEventListener("click", () => goTo(i), { signal }));
  section.addEventListener(
    "keydown",
    (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      let index: number;
      switch (event.key) {
        case "ArrowLeft":
          index = Math.max(0, current - 1);
          break;
        case "ArrowRight":
          index = Math.min(count - 1, current + 1);
          break;
        case "Home":
          index = 0;
          break;
        case "End":
          index = count - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      buttons[index].focus({ preventScroll: true });
      goTo(index);
    },
    { signal },
  );
  signal.addEventListener(
    "abort",
    () => {
      counter.textContent = "01";
      buttons.forEach((button) => button.removeAttribute("aria-current"));
      buttons[0].setAttribute("aria-current", "step");
      previous.removeAttribute("aria-disabled");
      next.textContent = "Next question";
      reveal.textContent = "Show answer";
      reveal.removeAttribute("aria-expanded");
      reveal.removeAttribute("aria-controls");
      status.textContent = "";
    },
    { once: true },
  );

  return (progress, approach) => {
    const x = follow(progress * count, count, 0.112);
    const index = Math.floor(x);
    const t = x - index;
    const { copy, question, answer } = stories[index];
    const changed = index !== current;
    const last = index === count - 1;
    const first = smooth(0.46, 0.95, approach);
    const enter = 1 - (index ? smooth(0, 0.108, t) : first);
    const exit = last ? 0 : smooth(0.892, 1, t);
    const lift = smooth(0.263, 0.465, t);
    const dismiss = last ? 0 : smooth(0.87, 0.975, t);
    const opacity = lift * (1 - dismiss);
    const visible = opacity > 0.46;
    const mobile = window.innerWidth < 761 || window.innerWidth / window.innerHeight < 0.91;

    if (changed) {
      current = index;
      counter.textContent = String(index + 1).padStart(2, "0");
      stories.forEach(({ scene }, j) => {
        scene.setAttribute("aria-hidden", String(j !== index));
        if (j === index) buttons[j].setAttribute("aria-current", "step");
        else buttons[j].removeAttribute("aria-current");
      });
      previous.setAttribute("aria-disabled", String(index === 0));
      next.textContent = last ? "Get in touch" : "Next question";
    }
    if (changed || visible !== answered) {
      answered = visible;
      reveal.textContent = visible ? "Hide answer" : "Show answer";
      reveal.setAttribute("aria-expanded", String(visible));
      reveal.setAttribute("aria-controls", answer.id);
      answer.setAttribute("aria-hidden", String(!visible));
      if (section.contains(document.activeElement)) {
        status.textContent = visible ? answer.textContent : question.textContent;
      }
    }

    // Adjacent illustrations travel on the same curve in both scroll directions.
    const position =
      index - (index ? 1 - smooth(-0.12, 0.12, t) : 0) + (last ? 0 : smooth(0.88, 1.12, t));
    const drift = 1 - first;
    stories.forEach(({ scene, art }, j) => {
      buttons[j].style.setProperty("--fill", String(clamp(progress * count - j)));
      const d = j - position;
      const distance = Math.abs(d);
      scene.classList.toggle("on-stage", distance < 1);
      if (distance >= 1) return;
      const rise = smooth(0.263, 0.465, x - j);
      art.style.opacity = String((1 - smooth(0.16, 1, distance)) * first);
      const dx = d * 96 + drift * 13;
      const dy = distance * distance * 19 + drift * 11 - 11 * rise;
      const angle = d * 34 + drift * 16 - 4 * rise;
      const zoom = 1 - 0.19 * rise - 0.3 * distance - 0.12 * drift;
      art.style.transform = `translate3d(${dx}%,${dy}%,0) rotate(${angle}deg) scale(${zoom})`;
    });

    const offset = (mobile ? -5.8 : -7.8) * lift + enter * 4.5 - exit * 3.6;
    copy.style.transform = `translate3d(0,${offset}svh,0)`;
    question.style.opacity = String(1 - 0.88 * (enter + exit));
    question.style.clipPath = `inset(${exit * 100}% 0 ${enter * 100}% 0)`;
    answer.style.opacity = String(opacity);
    answer.style.transform = `translate3d(0,${(1 - lift) * 21 - dismiss * 13}px,0)`;
    answer.style.clipPath = `inset(${dismiss * 100}% 0 ${(1 - lift) * 99}% 0)`;
  };
}
