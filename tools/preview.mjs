// Run locally after npm run build:sites. No form contents persist when preview stops.
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { createReadStream, readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, extname } from "node:path";
import worker from "../dist/server/index.js";
import { findRedirect } from "../src/lib/redirects.js";
const db = new DatabaseSync(":memory:");
for (const file of readdirSync("drizzle")
  .filter((f) => f.endsWith(".sql"))
  .sort()) {
  db.exec(readFileSync("drizzle/" + file, "utf8"));
}
const DB = {
  prepare(sql) {
    return {
      bind(...args) {
        return {
          run() {
            const { changes } = db.prepare(sql).run(...args);
            return { success: true, meta: { changes } };
          },
        };
      },
    };
  },
};
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".mp3": "audio/mpeg",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".png": "image/png",
  ".json": "application/json",
};
const root = resolve("dist/client");
const port = Number(process.env.PORT || 8772);
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://127.0.0.1:" + port);
    if (url.pathname.startsWith("/api/") || findRedirect(url.pathname)) {
      const request = new Request(url, {
        method: req.method,
        headers: req.headers,
        body: req.method === "POST" ? req : undefined,
        duplex: "half",
      });
      const out = await worker.fetch(request, {
        DB,
        CALCOM_WEBHOOK_SECRET: process.env.CALCOM_WEBHOOK_SECRET,
      });
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(await out.text());
      return;
    }
    // Next exports /services and its children as .html siblings of route directories.
    const route = url.pathname.replace(/\/$/, "") || "/index";
    const path = resolve(root, "." + route + (extname(route) ? "" : ".html"));
    if (!path.startsWith(root + "/")) throw Error();
    const file = statSync(path);
    if (!file.isFile()) throw Error();
    const size = file.size;
    let start = 0,
      end = size - 1;
    const range = req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    if (range) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(Number(range[2]), end);
      if (start > end) {
        res.writeHead(416);
        res.end();
        return;
      }
      res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + size);
    }
    res.writeHead(range ? 206 : 200, {
      "Content-Type": types[extname(path)] || "text/plain",
      "Content-Length": end - start + 1,
      "Accept-Ranges": "bytes",
      "Cache-Control": "no-store",
    });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    createReadStream(path, { start, end }).pipe(res);
  } catch {
    res.writeHead(404, { "Content-Type": types[".html"] });
    res.end(req.method === "HEAD" ? undefined : readFileSync(resolve(root, "404.html")));
  }
}).listen(port, "127.0.0.1", () => console.log("Devtrel preview http://127.0.0.1:" + port));
