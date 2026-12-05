import { registerRoutes } from "../../router/registry";

/**
 * Reproducible AC4 demo, enabled only with VITE_ROUTE_CONFLICT_DEMO=1. It claims
 * /demo, which the demo module already owns, so development mode refuses to boot
 * with [route-conflict] and production mode keeps the first registrant.
 */
export const conflictDemoModule = {
  module: "crm-demo",
  routes: [
    {
      path: "/demo",
      lazy: () => import("../../pages/demo"),
      meta: {
        titleKey: "route.demo",
        permissions: ["crm:member:read"],
        hideInMenu: true,
      },
    },
  ],
};

export function registerConflictDemoModule(): boolean {
  return registerRoutes(conflictDemoModule);
}
