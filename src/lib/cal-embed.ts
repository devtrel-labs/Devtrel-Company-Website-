// Loader for the Cal.com embed. This follows Cal.com's published snippet: calls are queued on
// window.Cal until embed.js loads and replays them. The script is fetched only when a booker
// is first shown, and a failed download is reported so the page can fall back.

type Queue = { push: (args: ArrayLike<unknown>) => unknown };
type Api = ((...args: unknown[]) => void) & { q: Queue };
type Cal = Api & { ns: Record<string, Api>; loaded?: boolean };

declare global {
  interface Window {
    Cal?: Cal;
  }
}

export type CalEvent<T = Record<string, unknown>> = {
  detail: { type: string; namespace?: string; data: T };
};

const failures = new Set<string>();
const loaded = new Set<string>();
/** Dispatched on window when the embed script cannot be downloaded. */
export const failedEvent = "devtrel:cal-failed";
/** Dispatched on window once the embed script has run. */
export const readyEvent = "devtrel:cal-ready";

function install(src: string) {
  if (window.Cal) return;
  const push = (api: Api, args: ArrayLike<unknown>) => api.q.push(args);
  const cal = function (...args: unknown[]) {
    const self = window.Cal!;
    if (!self.loaded) {
      self.ns = {};
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.addEventListener("error", () => {
        failures.add(src);
        window.dispatchEvent(new Event(failedEvent));
      });
      script.addEventListener("load", () => {
        loaded.add(src);
        window.dispatchEvent(new Event(readyEvent));
      });
      document.head.appendChild(script);
      self.loaded = true;
    }
    if (args[0] === "init") {
      const api = function (...a: unknown[]) {
        push(api, a);
      } as Api;
      api.q = [] as ArrayLike<unknown>[];
      const namespace = args[1];
      if (typeof namespace === "string") {
        self.ns[namespace] = self.ns[namespace] || api;
        push(self.ns[namespace], args);
        push(self, ["initNamespace", namespace]);
      } else push(self, args);
      return;
    }
    push(self, args);
  } as Cal;
  cal.q = [] as ArrayLike<unknown>[];
  window.Cal = cal;
}

/** Start the embed for a namespace, once per page. Returns a function that runs Cal instructions. */
export function calNamespace(src: string, namespace: string, origin: string) {
  install(src);
  const cal = window.Cal!;
  if (!cal.ns?.[namespace]) cal("init", namespace, { origin });
  // Look the namespace up on each call: embed.js replaces the queue function once it loads.
  return (...args: unknown[]) => window.Cal!.ns[namespace](...args);
}

/** True once the embed script has failed to download. */
export function calFailed(src: string) {
  return failures.has(src);
}

/** True once the embed script has run. From then on it handles [data-cal-link] clicks itself. */
export function calLoaded(src: string) {
  return loaded.has(src);
}
