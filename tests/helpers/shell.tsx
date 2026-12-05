import { render } from "@testing-library/react";
import { RouterProvider } from "react-router-dom";
import { resetSession, signIn, type DemoAccountKey } from "../../src/auth/session";
import { registerDemoModule } from "../../src/modules/demo/routes";
import { createTestRouter } from "../../src/router/build";
import { resetRouteRegistry } from "../../src/router/registry";

export interface RenderShellOptions {
  account?: DemoAccountKey;
  baseUrl?: string;
}

/** Fresh registry + session for every test, demo module registered. */
export function bootstrapShell(): void {
  resetRouteRegistry();
  resetSession();
  registerDemoModule();
}

export function renderShell(initialEntries: string[], options: RenderShellOptions = {}) {
  resetSession();
  if (options.account) signIn(options.account);
  const router = createTestRouter(initialEntries, { basePath: options.baseUrl });
  const view = render(<RouterProvider router={router} />);
  return { ...view, router };
}

export function currentLocation(router: ReturnType<typeof createTestRouter>): string {
  return router.state.location.pathname + router.state.location.search;
}
