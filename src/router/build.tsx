import { createElement, Fragment, type ReactNode } from "react";
import {
  Outlet,
  createBrowserRouter,
  createMemoryRouter,
  type RouteObject,
} from "react-router-dom";
import type { RuntimeConfig } from "../config/runtime";
import { AuthGuard, PermissionGuard } from "./guards";
import { createLazyElement } from "./lazy-page";
import { getRegisteredRoutes } from "./registry";
import { createShellRouteConfigs } from "./shell-routes";
import { RouteTitle } from "./title";
import type { RouteConfig } from "./types";

function renderPage(route: RouteConfig): ReactNode {
  if (route.lazy) {
    return createLazyElement(route.lazy, route.path ?? "index");
  }
  if (route.element) return route.element;
  return createElement(Outlet);
}

function renderElement(route: RouteConfig): ReactNode {
  const permissions = route.meta?.permissions ?? [];
  const page = renderPage(route);
  const guarded =
    permissions.length > 0
      ? createElement(PermissionGuard, { permissions, children: page })
      : page;
  const body =
    route.meta?.public === true ? guarded : createElement(AuthGuard, null, guarded);
  return createElement(
    Fragment,
    null,
    createElement(RouteTitle, { titleKey: route.meta?.titleKey }),
    body,
  );
}

export function toRouteObjects(configs: RouteConfig[]): RouteObject[] {
  return configs.map((route): RouteObject => {
    const element = renderElement(route);
    const caseSensitive = route.caseSensitive ? { caseSensitive: true as const } : {};
    if (route.index) {
      return { index: true, element, ...caseSensitive };
    }
    return {
      path: route.path,
      element,
      ...caseSensitive,
      ...(route.children && route.children.length > 0
        ? { children: toRouteObjects(route.children) }
        : {}),
    };
  });
}

export function buildAppRoutes(): RouteObject[] {
  return toRouteObjects(createShellRouteConfigs(getRegisteredRoutes()));
}

export function createAppRouter(config: Pick<RuntimeConfig, "basePath">) {
  return createBrowserRouter(buildAppRoutes(), {
    basename: config.basePath || undefined,
  });
}

// Same route objects, memory history: used by every Vitest assertion so the
// behaviour under test is the one shipped by createBrowserRouter.
export function createTestRouter(
  initialEntries: string[],
  options: { basePath?: string } = {},
): ReturnType<typeof createMemoryRouter> {
  return createMemoryRouter(buildAppRoutes(), {
    initialEntries,
    basename: options.basePath || undefined,
  });
}
