import { registerRoutes } from "../../router/registry";

/**
 * A business module owns its own routes and registers them from its own folder.
 * The shell route file (src/router/shell-routes.tsx) is never edited for this.
 */
export const demoModule = {
  module: "demo",
  routes: [
    {
      path: "/demo",
      lazy: () => import("../../pages/demo"),
      meta: {
        titleKey: "route.demo",
        icon: "view-module",
        permissions: ["workbench:demo:read"],
        breadcrumbKey: "breadcrumb.demo",
      },
    },
  ],
};

export function registerDemoModule(options?: { strict?: boolean }): boolean {
  return registerRoutes(demoModule, options);
}
