export function element<E extends HTMLElement = HTMLElement>(
  selector: string,
  root: ParentNode = document,
) {
  const match = root.querySelector<E>(selector);
  if (!match) throw new Error("Missing Devtrel motion element: " + selector);
  return match;
}

export function elements<E extends HTMLElement = HTMLElement>(selector: string) {
  return Array.from(document.querySelectorAll<E>(selector));
}

export const clamp = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function ease(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function saveData() {
  const device = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !!device.connection?.saveData;
}

// The server markup is also the reduced-motion layout. Restore just the
// attributes this controller changes on preference switches and Fast Refresh.
export function resetOnAbort(signal: AbortSignal, nodes: HTMLElement[], ...attributes: string[]) {
  const original = nodes.map((node) => attributes.map((key) => node.getAttribute(key)));
  signal.addEventListener(
    "abort",
    () => {
      nodes.forEach((node, i) =>
        attributes.forEach((key, j) => {
          const value = original[i][j];
          if (value === null) node.removeAttribute(key);
          else node.setAttribute(key, value);
        }),
      );
    },
    { once: true },
  );
}
