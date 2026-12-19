import { resolve } from "node:path";
import { nextRedirects } from "./src/lib/redirects.js";

const sites = process.env.DEVTREL_SITES_BUILD === "1";

/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  poweredByHeader: false,
  // The Sites staging folder shares node_modules with the root project.
  turbopack: { root: sites ? resolve("..") : process.cwd() },
  ...(sites
    ? { output: "export" }
    : {
        async redirects() {
          return [
            ...nextRedirects(),
            // Older bookmarks used .html file names.
            { source: "/work.html", destination: "/solutions", permanent: false },
          ];
        },
      }),
};

export default config;
