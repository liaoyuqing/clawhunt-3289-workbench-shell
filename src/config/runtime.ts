export interface RuntimeConfig {
  basePath: string;
  apiBaseUrl: string;
  locale: string;
  titleSuffix: string;
}

export const DEFAULT_RUNTIME_CONFIG: RuntimeConfig = {
  basePath: "",
  apiBaseUrl: "/api",
  locale: "zh-CN",
  titleSuffix: "会员空间平台",
};

declare global {
  interface Window {
    __APP_CONFIG__?: Record<string, unknown>;
  }
}

// Normalize a deployment base path: "console/", "/console/" and "console" all
// become "/console". A trailing slash would make child routes resolve as
// "/console//dashboard" and every refresh would land on the 404 page.
export function normalizeBasePath(raw: string | null | undefined): string {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value || value === "/") return "";
  const withLeading = value.startsWith("/") ? value : "/" + value;
  return withLeading.replace(/\/+$/, "");
}

export function resolveRuntimeConfig(payload: unknown): RuntimeConfig {
  const source =
    payload && typeof payload === "object" ? (payload as Record<string, unknown>) : {};
  const pick = (key: keyof RuntimeConfig): string => {
    const value = source[key];
    return typeof value === "string" && value.length > 0
      ? value
      : DEFAULT_RUNTIME_CONFIG[key];
  };
  return {
    basePath: normalizeBasePath(pick("basePath")),
    apiBaseUrl: pick("apiBaseUrl"),
    locale: pick("locale"),
    titleSuffix: pick("titleSuffix"),
  };
}

// Boot-time configuration: window.__APP_CONFIG__ (public/config.js) first, then
// the optional runtime endpoint. The endpoint is read once at boot; a missing or
// not-yet-implemented API keeps the static config, so the shell always boots.
export async function loadRuntimeConfig(): Promise<RuntimeConfig> {
  const fromWindow = resolveRuntimeConfig(typeof window === "undefined" ? {} : window.__APP_CONFIG__);
  try {
    const response = await fetch(fromWindow.apiBaseUrl + "/config/runtime", {
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return fromWindow;
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return fromWindow;
    return resolveRuntimeConfig({ ...fromWindow, ...(payload as Record<string, unknown>) });
  } catch {
    return fromWindow;
  }
}
