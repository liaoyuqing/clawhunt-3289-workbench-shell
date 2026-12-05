import { createElement } from "react";
import { Navigate } from "react-router-dom";
import { WorkbenchLayout } from "../layouts/WorkbenchLayout";
import { dashboardRoute } from "./dashboard-route";
import type { RouteConfig } from "./types";

/**
 * The shell owns only the frame, the login page, the two error pages and one
 * placeholder page (/dashboard). Business pages live in src/modules/* and are
 * appended as layout children at build time, so this file never changes when a
 * module is added.
 */
export function createShellRouteConfigs(moduleRoutes: RouteConfig[]): RouteConfig[] {
  return [
    {
      path: "/login",
      lazy: () => import("../pages/login"),
      meta: { titleKey: "route.login", hideInMenu: true, public: true },
    },
    {
      path: "/403",
      lazy: () => import("../pages/errors/ForbiddenPage"),
      meta: { titleKey: "route.forbidden", hideInMenu: true, public: true },
    },
    {
      path: "/404",
      lazy: () => import("../pages/errors/NotFoundPage"),
      meta: { titleKey: "route.notFound", hideInMenu: true, public: true },
    },
    {
      path: "/",
      element: createElement(WorkbenchLayout),
      children: [
        {
          index: true,
          element: createElement(Navigate, { to: "/dashboard", replace: true }),
        },
        dashboardRoute,
        ...moduleRoutes,
      ],
    },
    {
      path: "*",
      lazy: () => import("../pages/errors/NotFoundPage"),
      meta: { titleKey: "route.notFound", hideInMenu: true, public: true },
    },
  ];
}
