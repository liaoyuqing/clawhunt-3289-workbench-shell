import { createShellRouteConfigs } from "./shell-routes";
import type { ModuleRoutes, RouteConfig } from "./types";

export interface RegisterOptions {
  /**
   * true: a duplicate path throws (default in development).
   * false: log the conflict, keep the first registrant and refuse the new module
   * (production keeps serving instead of crashing on boot).
   */
  strict?: boolean;
  onConflict?: (message: string) => void;
  logger?: Pick<Console, "error">;
}

interface RegisteredModule {
  module: string;
  routes: RouteConfig[];
}

const modules: RegisteredModule[] = [];
const owners = new Map<string, string>();
let shellSeeded = false;

export function normalizePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withLeading = trimmed.startsWith("/") ? trimmed : "/" + trimmed;
  const withoutTrailing = withLeading.replace(/\/+$/, "");
  return withoutTrailing || "/";
}

export function joinPath(parentPath: string, childPath?: string): string {
  const base = normalizePath(parentPath);
  if (!childPath || childPath === "/") return base;
  const segment = normalizePath(childPath);
  if (base === "/") return segment;
  return normalizePath(base + segment);
}

export function conflictMessage(path: string, firstModule: string, nextModule: string): string {
  return (
    "[route-conflict] " +
    path +
    " 已由 " +
    firstModule +
    " 注册，" +
    nextModule +
    " 重复注册了同一路径"
  );
}

// Full paths of a route subtree, used for conflict detection. Index routes and
// wildcard routes own no path and are skipped.
export function collectPaths(route: RouteConfig, parentPath = ""): string[] {
  const full = route.path === undefined || route.path === "" ? "" : joinPath(parentPath, route.path);
  const own = route.index || !full || full.includes("*") ? [] : [full];
  const childPaths = (route.children ?? []).flatMap((child) =>
    collectPaths(child, full || parentPath),
  );
  return own.concat(childPaths);
}

function seedShellRoutes(): void {
  if (shellSeeded) return;
  shellSeeded = true;
  for (const route of createShellRouteConfigs([])) {
    for (const path of collectPaths(route, "")) {
      owners.set(path, "shell");
    }
  }
}

export function findConflicts(moduleName: string, routes: RouteConfig[]): string[] {
  seedShellRoutes();
  const conflicts: string[] = [];
  const localOwners = new Map<string, string>();
  for (const route of routes) {
    for (const path of collectPaths(route, "")) {
      const existing = owners.get(path) ?? localOwners.get(path);
      if (existing) {
        conflicts.push(conflictMessage(path, existing, moduleName));
      } else {
        localOwners.set(path, moduleName);
      }
    }
  }
  return conflicts;
}

function commit(moduleName: string, routes: RouteConfig[]): void {
  for (const route of routes) {
    for (const path of collectPaths(route, "")) {
      owners.set(path, moduleName);
    }
  }
  modules.push({ module: moduleName, routes });
}

/**
 * Register one business module: registerRoutes({ module: "crm", routes: [...] }).
 * A module never edits the shell route file; it only owns its own directory.
 */
export function registerRoutes(input: ModuleRoutes, options: RegisterOptions = {}): boolean {
  const moduleName = typeof input?.module === "string" ? input.module.trim() : "";
  if (!moduleName) {
    throw new Error("[route-registry] 模块路由注册缺少 module 名称");
  }
  const strict = options.strict ?? Boolean(import.meta.env.DEV);
  const conflicts = findConflicts(moduleName, input.routes);
  if (conflicts.length === 0) {
    commit(moduleName, input.routes);
    return true;
  }
  if (strict) {
    throw new Error(conflicts.join("\n"));
  }
  const logger = options.logger ?? console;
  for (const message of conflicts) {
    logger.error(message);
    options.onConflict?.(message);
  }
  // Production: keep the first registrant, drop only the conflicting top-level
  // routes so the rest of the module still loads.
  const safeRoutes = input.routes.filter((route) =>
    collectPaths(route, "").every((path) => !owners.has(path)),
  );
  if (safeRoutes.length > 0) commit(moduleName, safeRoutes);
  return false;
}

export function getRegisteredRoutes(): RouteConfig[] {
  return modules.flatMap((entry) => entry.routes);
}

export function getRegisteredModules(): string[] {
  return modules.map((entry) => entry.module);
}

export function getRouteOwner(path: string): string | undefined {
  seedShellRoutes();
  return owners.get(normalizePath(path));
}

/** Test/dev helper: drop every module registration and the shell ownership map. */
export function resetRouteRegistry(): void {
  modules.length = 0;
  owners.clear();
  shellSeeded = false;
}
