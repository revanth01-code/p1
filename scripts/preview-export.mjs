// Local-only static performance preview of the Next export.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, sep, extname } from "node:path";
import { gzipSync } from "node:zlib";
const root = resolve("out");
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "application/javascript",
  ".txt": "text/x-component; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".json": "application/json",
};
const cache = new Map();
createServer((req, res) => {
  try {
    const path = decodeURIComponent(
      new URL(req.url, "http://localhost").pathname,
    );
    let file = resolve(root, "." + (path === "/" ? "/index" : path));
    if (!file.startsWith(root + sep) || !["GET", "HEAD"].includes(req.method))
      throw Error();
    if (existsSync(file + ".html")) file += ".html";
    const ext = extname(file);
    if (!Object.hasOwn(types, ext) || !statSync(file).isFile()) throw Error();
    const gz =
      /gzip/.test(req.headers["accept-encoding"]) &&
      ![".woff2", ".webp"].includes(ext);
    const key = file + gz;
    if (!cache.has(key)) {
      const raw = readFileSync(file);
      cache.set(key, gz ? gzipSync(raw) : raw);
    }
    const bytes = cache.get(key);
    res.writeHead(200, {
      "Content-Type": types[ext],
      "Cache-Control": path.startsWith("/_next/static/")
        ? "public, max-age=31536000, immutable"
        : "no-cache",
      "Content-Length": bytes.length,
      ...(gz ? { "Content-Encoding": "gzip" } : {}),
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(Number(process.argv[2] || 3092), "127.0.0.1", () =>
  console.log("Static preview ready"),
);
