import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface ManifestChunk {
  file: string;
  src?: string;
  isEntry?: boolean;
  isDynamicEntry?: boolean;
  dynamicImports?: string[];
}

const manifestPath = resolve(process.cwd(), "dist/.vite/manifest.json");
const built = existsSync(manifestPath);
// Vite 把入口登记为 index.html（而不是 src/main.tsx）。
const MAIN_ENTRY_KEY = "index.html";

function readManifest(): Record<string, ManifestChunk> {
  return JSON.parse(readFileSync(manifestPath, "utf8")) as Record<string, ManifestChunk>;
}

function chunkPath(chunk: ManifestChunk): string {
  return resolve(process.cwd(), "dist", chunk.file);
}

const lazyPageEntries = [
  "src/pages/dashboard/index.tsx",
  "src/pages/demo/index.tsx",
  "src/pages/login/index.tsx",
  "src/pages/errors/ForbiddenPage.tsx",
];

describe.skipIf(!built)("AC3 pnpm build 懒加载分包", () => {
  it("ac3_build_manifest_exists", () => {
    expect(built).toBe(true);
    expect(statSync(manifestPath).size).toBeGreaterThan(0);
  });

  it("ac3_every_lazy_page_is_its_own_chunk", () => {
    const manifest = readManifest();
    for (const key of lazyPageEntries) {
      const chunk = manifest[key];
      expect(chunk, key + " 缺少构建产物").toBeTruthy();
      expect(chunk.isDynamicEntry, key + " 不是动态入口").toBe(true);
      expect(existsSync(chunkPath(chunk)), chunk.file + " 文件不存在").toBe(true);
      expect(statSync(chunkPath(chunk)).size).toBeGreaterThan(0);
    }
  });

  it("ac3_lazy_chunks_have_distinct_files", () => {
    const manifest = readManifest();
    const files = lazyPageEntries.map((key) => manifest[key].file);
    expect(new Set(files).size).toBe(files.length);
    const entryFile = manifest[MAIN_ENTRY_KEY].file;
    expect(files).not.toContain(entryFile);
  });

  it("ac3_main_entry_does_not_inline_page_markers", () => {
    const manifest = readManifest();
    const mainChunk = readFileSync(chunkPath(manifest[MAIN_ENTRY_KEY]), "utf8");
    expect(mainChunk).not.toContain("dashboard-page-marker");
    expect(mainChunk).not.toContain("demo-page-marker");
    const dashboardChunk = readFileSync(
      chunkPath(manifest["src/pages/dashboard/index.tsx"]),
      "utf8",
    );
    expect(dashboardChunk).toContain("dashboard-page-marker");
  });

  it("ac3_entry_declares_the_lazy_imports", () => {
    const manifest = readManifest();
    const dynamicImports = manifest[MAIN_ENTRY_KEY].dynamicImports ?? [];
    for (const key of lazyPageEntries) {
      expect(dynamicImports).toContain(key);
    }
  });
});
