import { clamp, ease, element, elements, mix, resetOnAbort } from "./shared";
import type { Navigation } from "./navigation";

export function setupServices(signal: AbortSignal, reduced: boolean, nav: Navigation) {
  const serviceArea = element(".expertise"),
    stage = element(".services-pin");
  const items = elements<HTMLButtonElement>(".service-index button");
  const scenes = elements(".chapter");
  const [build, automation, security, growth] = scenes;
  const arm = element(".arm", automation),
    phone = element(".phone-demo", build),
    lens = element(".optic", growth);
  const gaze = element(".gaze", security),
    eyes = element("img", gaze),
    buildTitle = element("h3", build);
  resetOnAbort(signal, [serviceArea], "class", "style");
  serviceArea.style.setProperty("--service-count", String(scenes.length));
  resetOnAbort(signal, [stage], "class", "data-chapter");
  resetOnAbort(signal, scenes, "style", "aria-hidden", "inert");
  resetOnAbort(signal, items, "aria-selected", "tabindex");
  resetOnAbort(signal, [arm, phone, lens, eyes, buildTitle], "style");
  let service = -1,
    serviceStart = 0,
    serviceLength = 0,
    w = 1,
    h = 1;
  const visibility = new IntersectionObserver(
    ([e]) => {
      if (!signal.aborted) stage.classList.toggle("in-view", e.isIntersecting);
    },
    { threshold: 0.48 },
  );
  visibility.observe(stage);
  const sweep = "cubic-bezier(.21,.81,.19,1)";
  let transitions: Animation[] = [];
  function play(node: Element, from: Keyframe, to: Keyframe, duration = 780, delay = 0) {
    transitions.push(
      node.animate([from, to], { duration, delay, fill: "backwards", easing: sweep }),
    );
  }
  function revealChapter(old: number, i: number) {
    const incoming = scenes[i],
      outgoing = scenes[old],
      forward = i > old;
    const appear = forward ? incoming : outgoing,
      beneath = forward ? outgoing : incoming;
    const focus = (el: HTMLElement, x: number, y: number) => {
      const r = el.getBoundingClientRect(),
        box = stage.getBoundingClientRect();
      return (
        Math.round(r.x - box.x + r.width * x) +
        "px " +
        Math.round(r.y - box.y + r.height * y) +
        "px"
      );
    };
    // Each chapter opens from the focal object of the one before it:
    // the gripper's sphere, then the eyes behind the mask.
    let closing: string,
      opened: string,
      ms = 790;
    if (appear === automation) {
      closing = "polygon(0 0,0 0,0 0,0 0)";
      opened = "polygon(0 0,200% 0,100% 202%,0 102%)";
    } else if (appear === security || appear === growth) {
      const origin = appear === security ? focus(arm, 0.675, 0.7035) : focus(eyes, 0.5, 0.41);
      closing = "circle(0px at " + origin + ")";
      opened = "circle(" + Math.ceil(Math.hypot(w, h)) + "px at " + origin + ")";
      ms = 960;
    } else {
      closing = "inset(100% 0 0 0)";
      opened = "inset(0% 0 0 0)";
    }
    appear.style.zIndex = "2";
    beneath.style.zIndex = "1";
    play(
      appear,
      { clipPath: forward ? closing : opened, opacity: 1 },
      { clipPath: forward ? opened : closing, opacity: 1 },
      ms,
    );
    play(
      beneath,
      { opacity: 1, scale: forward ? "1" : "1.08" },
      { opacity: 1, scale: forward ? "1.08" : "1" },
      ms,
    );
    const title = element("h3", incoming);
    if (incoming === growth) {
      play(title, { opacity: 0, scale: ".7" }, { opacity: 1, scale: "1" }, 870, 80);
      play(lens, { rotate: "-94deg" }, { rotate: "0deg" }, 1320);
    } else if (incoming === security) {
      play(gaze, { scale: "1.52" }, { scale: "1" }, 1350);
      play(title, { clipPath: "inset(0 50%)" }, { clipPath: "inset(0 0%)" }, 1000, 135);
    } else {
      play(
        title,
        { opacity: 0, transform: "translateY(32%)" },
        { opacity: 1, transform: "none" },
        790,
        130,
      );
    }
    if (incoming === automation)
      play(
        arm,
        { rotate: "-17deg", translate: "-10% -16%" },
        { rotate: "0deg", translate: "0 0" },
        1100,
      );
    if (incoming === build)
      play(
        phone,
        { translate: "-50% 38%", rotate: "-8deg" },
        { translate: "-50% 0", rotate: "0deg" },
        970,
      );
    for (const [j, el] of Array.from(incoming.querySelectorAll("p,.primary")).entries()) {
      play(
        el,
        { transform: "translateY(26px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 },
        540,
        200 + j * 55,
      );
    }
  }
  function showService(i: number, animate = true) {
    if (i === service) return;
    const old = service;
    service = i;
    const keyboard = items.some(
      (item) => item === document.activeElement && item.matches(":focus-visible"),
    );
    for (const action of transitions) action.cancel();
    transitions = [];
    stage.dataset.chapter = scenes[i].id.slice(6);
    items.forEach((tab, k) => {
      tab.setAttribute("aria-selected", String(k === i));
      tab.tabIndex = k === i ? 0 : -1;
      scenes[k].inert = k !== i;
      scenes[k].setAttribute("aria-hidden", String(k !== i));
      scenes[k].style.zIndex = k === i ? "2" : "0";
    });
    if (keyboard) items[i].focus({ preventScroll: true });
    if (animate && !reduced && old >= 0) revealChapter(old, i);
  }
  // Sticky panels share the same screen position. Deep links go to the
  // midpoint of the matching scroll interval instead of the panel's DOM top.
  const hashes = items.map((item) => "#" + item.dataset.slug);
  function selectService(i: number, fromLink = false) {
    nav.interrupt();
    if (!fromLink && location.hash !== hashes[i]) {
      history.replaceState(history.state, "", hashes[i]);
    }
    if (!serviceLength) {
      if (fromLink) nav.jump(serviceStart);
      showService(i, !fromLink);
      return;
    }
    const next = serviceStart + serviceLength * ((i + 0.5) / items.length);
    nav.jump(next);
    moveService(next, !fromLink);
  }
  let firstMeasure = true;
  function openLinkedService() {
    const index = hashes.indexOf(location.hash);
    if (index !== -1) selectService(index, true);
  }
  window.addEventListener("hashchange", openLinkedService, { signal });
  items.forEach((button, i) => {
    button.addEventListener("click", () => selectService(i), { signal });
    button.addEventListener(
      "keydown",
      (event) => {
        const destinations: Record<string, number> = {
          ArrowRight: (i + 1) % items.length,
          ArrowLeft: (i + items.length - 1) % items.length,
          Home: 0,
          End: items.length - 1,
        };
        if (!Object.hasOwn(destinations, event.key)) return;
        const dest = destinations[event.key];
        event.preventDefault();
        selectService(dest);
        items[dest].focus({ preventScroll: true });
      },
      { signal },
    );
  });
  function moveService(y: number, animate = true) {
    if (!serviceLength) return;
    const p = clamp((y - serviceStart) / serviceLength) * scenes.length;
    const i = Math.min(scenes.length - 1, Math.floor(p));
    const t = p - i;
    showService(i, animate && !nav.moving);
    const scene = scenes[i];
    if (scene === build) {
      const approach = 1 - ease(serviceStart - h, serviceStart, y);
      phone.style.transform = `translateY(${approach * 55}%) rotate(${approach * 9 + t * 4}deg) scale(${1 + t * 0.046})`;
      buildTitle.style.transform = "translateY(" + (-approach * 45 - t * 8) + "%)";
    }
    if (scene === automation)
      arm.style.transform =
        "rotate(" + mix(-3.5, 3.5, t) + "deg) translateY(" + mix(-3, 2, t) + "%)";
    if (scene === security) eyes.style.transform = "scale(" + mix(1, 1.13, t) + ")";
    if (scene === growth) lens.style.transform = "rotate(" + mix(-24, 48, t) + "deg)";
  }

  signal.addEventListener(
    "abort",
    () => {
      visibility.disconnect();
      for (const action of transitions) action.cancel();
    },
    { once: true },
  );
  function measure(width: number, height: number) {
    w = width;
    h = height;
    serviceArea.classList.toggle("pinned", !reduced);
    serviceStart = serviceArea.offsetTop;
    // With a short viewport or large text the index becomes a manual gallery.
    serviceLength = reduced ? 0 : Math.max(0, serviceArea.offsetHeight - stage.offsetHeight);
    if (firstMeasure) {
      firstMeasure = false;
      openLinkedService();
    }
    if (!reduced) moveService(window.scrollY, false);
  }
  function draw(y: number) {
    if (y > serviceStart - h - 80 && y < serviceStart + serviceLength + h + 80) moveService(y);
  }
  showService(0, false);
  return { measure, draw };
}
