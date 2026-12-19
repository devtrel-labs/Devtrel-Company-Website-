import { element } from "./timeline";

type Frame = ImageBitmap | HTMLImageElement;

function release(frame: Frame) {
  if ("close" in frame) frame.close();
}

async function decode(blob: Blob): Promise<Frame> {
  if (typeof createImageBitmap === "function") return createImageBitmap(blob);
  const image = new Image();
  const url = URL.createObjectURL(blob);
  try {
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Keep compressed files for reverse scroll, but only nine decoded frames per scene.
export function sequence(
  holder: HTMLElement,
  folder: "folio",
  signal: AbortSignal,
  initial = 0,
) {
  const canvas = element<HTMLCanvasElement>(holder, "canvas");
  const context = canvas.getContext("2d");
  const indexes = Array.from({ length: 36 }, (_, i) => i);
  const cache = new Map<number, Frame>();
  const files = new Map<number, Blob>();
  const busy = new Set<number>();
  const failed = new Set<number>();
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  const saveData = connection?.saveData;
  let started = false,
    wanted = initial,
    drawn = -1;

  const distance = (i: number) => Math.abs(wanted - i);
  const byDistance = (a: number, b: number) => distance(a) - distance(b);

  function nearest() {
    if (!context || signal.aborted) return;
    const best = Array.from(cache.keys()).sort(byDistance)[0];
    if (best === undefined || (drawn >= 0 && distance(best) >= distance(drawn))) return;
    const frame = cache.get(best);
    if (!frame) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(frame, 0, 0, canvas.width, canvas.height);
    holder.classList.add("loaded");
    drawn = best;
  }

  async function load(i: number) {
    let blob = files.get(i);
    if (!blob) {
      const path = "/story/" + folder + "/" + String(i).padStart(3, "0") + ".webp";
      const response = await fetch(path, { priority: "low", signal });
      if (!response.ok) throw new Error("Story frame unavailable");
      blob = await response.blob();
      if (signal.aborted) return;
      files.set(i, blob);
    }
    if (distance(i) > 3) return;
    const bitmap = await decode(blob);
    if (signal.aborted || distance(i) > 3) return release(bitmap);
    cache.set(i, bitmap);
    if (cache.size > 9) {
      const [last] = Array.from(cache.keys()).sort((a, b) => byDistance(b, a));
      const old = cache.get(last);
      if (old) release(old);
      cache.delete(last);
    }
    nearest();
  }

  function pump() {
    if (!started || !context || signal.aborted || busy.size >= 3) return;
    const candidates = indexes
      .filter(
        (i) =>
          !busy.has(i) &&
          !failed.has(i) &&
          !cache.has(i) &&
          (distance(i) < (saveData ? 2 : 4) || (!files.has(i) && (!saveData || i % 7 === 0))),
      )
      .sort(byDistance);
    for (const i of candidates.slice(0, 3 - busy.size)) {
      busy.add(i);
      load(i)
        .catch(() => failed.add(i))
        .finally(() => {
          busy.delete(i);
          pump();
        });
    }
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return;
      started = true;
      observer.disconnect();
      pump();
    },
    { rootMargin: "110% 0px" },
  );
  observer.observe(holder);
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      cache.forEach(release);
      cache.clear();
      files.clear();
      holder.classList.remove("loaded");
    },
    { once: true },
  );

  return (index: number) => {
    if (wanted === index && drawn >= 0) return;
    wanted = index;
    nearest();
    pump();
  };
}
