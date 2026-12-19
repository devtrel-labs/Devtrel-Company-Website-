import { ease, element, resetOnAbort, saveData } from "./shared";

type Frame = ImageBitmap | HTMLImageElement;

function release(frame: Frame) {
  if ("close" in frame) frame.close();
}

async function decode(blob: Blob): Promise<Frame> {
  if (typeof createImageBitmap === "function") return createImageBitmap(blob);
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// The first frame is a static poster. Start fetching the remaining sequence
// near the last question, prioritizing the closest frame to the playhead.
export function setupFooter(signal: AbortSignal) {
  const footer = element(".closer"),
    knot = element(".knot");
  const canvas = element<HTMLCanvasElement>(".knot canvas");
  const surface = canvas.getContext("2d");
  if (!surface) return;
  resetOnAbort(signal, [knot], "class");
  resetOnAbort(signal, [canvas], "width", "height");
  const stride = saveData() ? 10 : window.innerWidth < 700 ? 3 : 2;
  const jobs: number[] = [],
    queued = new Set<number>();
  const blobs = new Map<number, Blob>(),
    decoded = new Map<number, Frame>(),
    opening = new Set<number>();
  let busy = 0,
    current = 0,
    wanted = 0,
    started = false;
  let finish = 0,
    endHeight = 0,
    h = 1;

  async function fetchFrame(n: number) {
    busy++;
    try {
      const path = "/gold/frames/" + String(n).padStart(3, "0") + ".webp";
      const response = await fetch(path, { signal, priority: "low" });
      if (response.ok) {
        const blob = await response.blob();
        if (!signal.aborted) blobs.set(n, blob);
      }
    } catch {
      // Retain the poster or closest available frame if a request fails.
    } finally {
      busy--;
      if (!signal.aborted) {
        pump();
        paint();
      }
    }
  }
  function pump() {
    while (busy < 4 && jobs.length) {
      const n = jobs.shift();
      if (n !== undefined) void fetchFrame(n);
    }
  }
  function warmLogo() {
    if (started || signal.aborted) return;
    started = true;
    for (const step of [12, 6, stride]) {
      for (let i = step; i <= 120; i += step) {
        if (i % stride === 0 && !queued.has(i)) {
          queued.add(i);
          jobs.push(i);
        }
      }
    }
    pump();
  }
  const distance = (n: number) => Math.abs(n - wanted);
  async function openFrame(n: number) {
    const blob = blobs.get(n);
    if (!blob || opening.has(n) || decoded.has(n) || opening.size >= 3) return;
    opening.add(n);
    try {
      const image = await decode(blob);
      if (signal.aborted) {
        release(image);
        return;
      }
      decoded.set(n, image);
      // Bound large decoded surfaces even when scrolling through all frames.
      if (decoded.size > 11) {
        const drop = Array.from(decoded.keys()).sort((x, y) => distance(y) - distance(x))[0];
        const frame = decoded.get(drop);
        if (frame) release(frame);
        decoded.delete(drop);
      }
    } catch {
      blobs.delete(n);
    } finally {
      opening.delete(n);
      paint();
    }
  }
  function paint() {
    if (signal.aborted || !wanted || !surface) return;
    let choice = current;
    for (const n of decoded.keys()) if (distance(n) < distance(choice)) choice = n;
    const bitmap = decoded.get(choice);
    if (choice !== current && bitmap) {
      if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
      }
      surface.clearRect(0, 0, canvas.width, canvas.height);
      surface.drawImage(bitmap, 0, 0);
      knot.classList.add("show");
      current = choice;
    }
    const nearby = Array.from(blobs.keys())
      .sort((x, y) => distance(x) - distance(y))
      .slice(0, 4);
    for (const n of nearby) void openFrame(n);
  }
  function measure(height: number) {
    h = height;
    finish = footer.offsetTop;
    endHeight = footer.offsetHeight - h;
  }
  function draw(y: number) {
    if (y <= finish - h * 1.3) return;
    warmLogo();
    const p = ease(finish - h * 0.5, finish + endHeight * 0.93, y);
    const n = Math.round((p * 120) / stride) * stride;
    if (wanted === n) return;
    wanted = n;
    if (n === 0) {
      current = 0;
      knot.classList.remove("show");
      return;
    }
    const pos = jobs.indexOf(n);
    if (pos > 0) {
      jobs.splice(pos, 1);
      jobs.unshift(n);
    }
    paint();
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        warmLogo();
        observer.disconnect();
      }
    },
    { rootMargin: "120% 0px" },
  );
  observer.observe(footer);
  signal.addEventListener(
    "abort",
    () => {
      observer.disconnect();
      for (const frame of decoded.values()) release(frame);
      decoded.clear();
      blobs.clear();
      jobs.length = 0;
    },
    { once: true },
  );
  return { measure, draw };
}
