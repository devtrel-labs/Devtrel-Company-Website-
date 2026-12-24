// Retired URLs and where they now point. Used by next.config.mjs (Node build),
// server/index.js (hosted static build) and tools/preview.mjs.
// A source ending in "/:path*" also matches the bare path and everything below it.
export const legacy = /** @type {const} */ ([
  ["/work/:path*", "/solutions"],
  ["/dispatch", "/solutions"],
  ["/standards", "/solutions"],
  ["/industries/:path*", "/solutions"],
  ["/insights/:path*", "/solutions"],
  ["/process", "/#process"],
  ["/careers", "/about"],
  ["/faq", "/contact#faq"],
  ["/book", "/book-a-meeting"],
  ["/book-a-call", "/book-a-meeting"],
  ["/services/web-development", "/services#service-web"],
  ["/services/mobile-app-development", "/services#service-web"],
  ["/services/ai-automation", "/services#service-ai"],
  ["/services/cybersecurity", "/services#service-security"],
  ["/services/seo", "/services#service-growth"],
  ["/services/social-media-marketing", "/services#service-growth"],
  ["/services/social-media-advertising", "/services#service-growth"],
]);

/** @param {string} pathname @returns {string | null} */
export function findRedirect(pathname) {
  const path = pathname.replace(/\.html$/, "").replace(/(.)\/+$/, "$1");
  for (const [source, destination] of legacy) {
    const base = source.replace(/\/:path\*$/, "");
    if (path === base || (base !== source && path.startsWith(base + "/"))) return destination;
  }
  return null;
}

/** Next.js redirect entries, including the .html and trailing-slash spellings of old links. */
export function nextRedirects() {
  return legacy.flatMap(([source, destination]) =>
    (source.endsWith("/:path*") ? [source] : [source, source + ".html"]).map((s) => ({
      source: s,
      destination,
      permanent: false,
    })),
  );
}
