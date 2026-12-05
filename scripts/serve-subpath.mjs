#!/usr/bin/env node
// Serves dist/ under /console to prove the runtime basePath support: the same
// build works on a sub path because index.html uses relative asset URLs and
// config.js is rewritten with the deployment base path.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.argv[2] ?? 4190);
const host = "127.0.0.1";
const prefix = "/console";
const distDir = resolve(fileURLToPath(new URL("../dist", import.meta.url)));
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

const runtimeConfig = {
  basePath: prefix,
  apiBaseUrl: prefix + "/api",
  locale: "zh-CN",
  titleSuffix: "会员空间平台",
};

function send(res, status, type, body) {
  res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://" + host);
  if (!url.pathname.startsWith(prefix)) {
    res.writeHead(302, { Location: prefix + "/" });
    res.end();
    return;
  }
  const rest = url.pathname.slice(prefix.length) || "/";
  if (rest === "/config.js") {
    send(res, 200, types[".js"], "window.__APP_CONFIG__ = " + JSON.stringify(runtimeConfig) + ";\n");
    return;
  }
  const filePath = join(distDir, normalize(rest));
  if (!filePath.startsWith(distDir)) {
    send(res, 403, "text/plain; charset=utf-8", "forbidden");
    return;
  }
  try {
    const info = await stat(filePath);
    if (info.isFile()) {
      send(res, 200, types[extname(filePath)] ?? "application/octet-stream", await readFile(filePath));
      return;
    }
  } catch {
    // fall through to the SPA entry
  }
  send(res, 200, types[".html"], await readFile(join(distDir, "index.html")));
});

server.listen(port, host, () => {
  console.log("[subpath] " + prefix + "/ -> " + distDir + " on port " + port);
});
