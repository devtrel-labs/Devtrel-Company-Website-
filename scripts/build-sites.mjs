// Export the React pages separately so a Sites build never overwrites the Next.js server build.
// In this deployment only, the Worker handles /api/inquiries against the existing D1 database.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, rmSync, readdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { build } from "esbuild";

const require = createRequire(import.meta.url);
const staging = resolve(".next-sites");
const client = "dist/client";

rmSync(staging, { recursive: true, force: true });
mkdirSync(staging);
try {
  for (const entry of ["package.json", "tsconfig.json", "src", "public", "next.config.mjs"]) {
    cpSync(entry, resolve(staging, entry), {
      recursive: true,
      filter: (source) => resolve(source) !== resolve("src/app/api"),
    });
  }
  execFileSync(process.execPath, [require.resolve("next/dist/bin/next"), "build"], {
    cwd: staging,
    env: { ...process.env, DEVTREL_SITES_BUILD: "1" },
    stdio: "inherit",
  });

  rmSync("dist", { recursive: true, force: true });
  cpSync(resolve(staging, "out"), client, { recursive: true });
  const sitemap = readFileSync(resolve(client, "sitemap.xml"), "utf8");
  const pages = new Set(
    Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), ([, loc]) => new URL(loc).pathname),
  );
  for (const route of pages) {
    const file = route === "/" ? "index.html" : route.slice(1) + ".html";
    if (!existsSync(resolve(client, file))) throw new Error("Missing exported route " + route);
  }
  const files = readdirSync(client, { recursive: true }).filter((file) => file.endsWith(".html"));
  for (const file of files) {
    const route = file === "index.html" ? "/" : "/" + file.slice(0, -5);
    if (
      !pages.has(route) &&
      !["/404", "/_not-found", "/_global-error"].includes(route)
    ) {
      throw new Error("Exported page missing from sitemap: " + route);
    }
    const html = readFileSync(resolve(client, file), "utf8");
    for (const [, url] of html.matchAll(
      /(?:src|href|poster)="(\/[^"?#]+\.[a-z0-9]+)(?:\?[^"]*)?"/gi,
    )) {
      if (!existsSync(client + url)) throw new Error("Missing asset " + url);
    }
  }
  await build({
    entryPoints: ["server/index.js"],
    outfile: "dist/server/index.js",
    bundle: true,
    platform: "neutral",
    target: "es2022",
    format: "esm",
  });
  cpSync(".openai/hosting.json", "dist/.openai/hosting.json");
  cpSync("drizzle", "dist/.openai/drizzle", { recursive: true });
} finally {
  rmSync(staging, { recursive: true, force: true });
}
