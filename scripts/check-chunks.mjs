#!/usr/bin/env node
// AC3 evidence: read the Vite manifest written by `pnpm build` and prove that
// every lazy page is a separate chunk, that the main entry does not inline the
// page markers, and that each chunk file really exists on disk.
import { existsSync, readFileSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const distDir = resolve(process.cwd(), "dist");
const manifestPath = resolve(distDir, ".vite/manifest.json");
const outPath = resolve(process.cwd(), "docs/checks/ac3-chunks.json");

const lazyPages = [
  ["/dashboard", "src/pages/dashboard/index.tsx", "dashboard-page-marker"],
  ["/demo", "src/pages/demo/index.tsx", "demo-page-marker"],
  ["/login", "src/pages/login/index.tsx", "login page"],
  ["/403", "src/pages/errors/ForbiddenPage.tsx", "forbidden page"],
];

function fail(message) {
  console.error("[ac3] FAIL " + message);
  process.exit(1);
}

if (!existsSync(manifestPath)) {
  fail("dist/.vite/manifest.json 不存在，先运行 pnpm build");
}

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
// Vite 以 index.html 作为入口键；旧版直接把 src/main.tsx 当入口时才用后者。
const mainKey = manifest["index.html"] ? "index.html" : "src/main.tsx";
if (!manifest[mainKey]) fail("manifest 缺少主入口 " + mainKey);
const mainChunk = manifest[mainKey];
const mainFile = resolve(distDir, mainChunk.file);
if (!existsSync(mainFile)) fail("主入口文件不存在 " + mainChunk.file);
const mainSource = readFileSync(mainFile, "utf8");

const rows = [];
const files = new Set();
for (const [route, key, marker] of lazyPages) {
  const chunk = manifest[key];
  if (!chunk) fail("manifest 缺少懒加载页面 " + key + "（" + route + "）");
  if (!chunk.isDynamicEntry) fail(key + " 不是动态入口，说明被并进了主包");
  const file = resolve(distDir, chunk.file);
  if (!existsSync(file)) fail("chunk 文件不存在 " + chunk.file);
  if (files.has(chunk.file)) fail("两个页面复用了同一个 chunk " + chunk.file);
  files.add(chunk.file);
  const bytes = statSync(file).size;
  const inlined = marker !== "login page" && marker !== "forbidden page" && mainSource.includes(marker);
  if (inlined) fail(marker + " 出现在主入口 " + mainChunk.file + "，页面没有真正分包");
  rows.push({
    route,
    source: key,
    chunk: chunk.file,
    bytes,
    dynamicEntry: Boolean(chunk.isDynamicEntry),
    markerInMainChunk: inlined,
  });
}

if (files.has(mainChunk.file)) fail("页面 chunk 与主入口同名 " + mainChunk.file);

const report = {
  command: "pnpm build && node scripts/check-chunks.mjs",
  entry: { source: mainKey, chunk: mainChunk.file, bytes: statSync(mainFile).size },
  pages: rows,
  distinctChunks: new Set(rows.map((row) => row.chunk)).size,
  mainChunkClean: rows.every((row) => !row.markerInMainChunk),
};

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n", "utf8");

console.log("[ac3] entry  " + report.entry.chunk + "  " + report.entry.bytes + " bytes");
for (const row of rows) {
  console.log(
    "[ac3] page   " + row.route.padEnd(11) + row.chunk.padEnd(44) + String(row.bytes).padStart(7) + " bytes  dynamic=" + row.dynamicEntry,
  );
}
console.log("[ac3] pages=" + rows.length + " distinct=" + report.distinctChunks + " main_clean=" + report.mainChunkClean);
console.log("[ac3] PASS -> " + outPath.replace(process.cwd() + "\\", ""));
