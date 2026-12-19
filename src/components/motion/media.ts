import { element } from "./shared";

export function setupMedia(signal: AbortSignal) {
  const ambient = new Audio();
  const sound = element<HTMLButtonElement>(".sound");
  const label = element(".sound-state");
  ambient.preload = "none";
  ambient.src = "/motion/score.mp3";
  ambient.loop = true;
  ambient.volume = 0.22;
  let wantsSound = false;

  function sync() {
    const available = !document.hidden && !document.querySelector("dialog[open]");
    if (wantsSound && available) {
      ambient.play().catch(() => {
        if (
          signal.aborted ||
          !wantsSound ||
          ambient.paused === false ||
          document.hidden ||
          document.querySelector("dialog[open]")
        )
          return;
        wantsSound = false;
        sync();
      });
    } else ambient.pause();
    sound.setAttribute("aria-pressed", String(wantsSound));
    label.textContent = wantsSound ? "Sound on" : "Sound off";
  }
  sound.addEventListener(
    "click",
    () => {
      wantsSound = !wantsSound;
      sync();
    },
    { signal },
  );
  document.addEventListener("visibilitychange", sync, { signal });
  document.addEventListener("devtrel:dialog", sync, { signal });
  signal.addEventListener(
    "abort",
    () => {
      ambient.pause();
      ambient.removeAttribute("src");
      ambient.load();
      label.textContent = "Sound off";
      sound.setAttribute("aria-pressed", "false");
    },
    { once: true },
  );
}
