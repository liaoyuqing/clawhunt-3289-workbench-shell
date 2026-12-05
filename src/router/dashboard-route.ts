import type { RouteConfig } from "./types";

/**
 * Shell placeholder page. It demonstrates the same RouteConfig shape a module
 * uses: lazy chunk + meta.titleKey + meta.permissions.
 */
export const dashboardRoute: RouteConfig = {
  path: "/dashboard",
  lazy: () => import("../pages/dashboard"),
  meta: {
    titleKey: "route.dashboard",
    icon: "dashboard",
    permissions: ["workbench:dashboard:read"],
    breadcrumbKey: "breadcrumb.dashboard",
  },
};
