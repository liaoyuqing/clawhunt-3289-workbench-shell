import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerRoutes } from "../src/router/registry";
import type { ModuleRoutes } from "../src/router/types";
import { bootstrapShell, currentLocation, renderShell } from "./helpers/shell";

const financeModule: ModuleRoutes = {
  module: "finance",
  routes: [
    {
      path: "/finance/receivables",
      element: <div data-testid="page-finance">应收</div>,
      meta: {
        titleKey: "finance.receivables",
        permissions: ["workbench:dashboard:read", "finance:receivable:export"],
      },
    },
  ],
};

describe("AC2 PermissionGuard", () => {
  beforeEach(() => {
    bootstrapShell();
  });

  it("ac2_missing_permission_goes_403", async () => {
    const { router } = renderShell(["/demo"], { account: "viewer" });
    await screen.findByTestId("page-403");
    expect(currentLocation(router)).toBe("/403");
    expect(screen.getByTestId("page-403")).toHaveTextContent("workbench:demo:read");
  });

  it("ac2_full_permission_passes", async () => {
    const { router } = renderShell(["/demo"], { account: "admin" });
    await screen.findByTestId("page-demo");
    expect(currentLocation(router)).toBe("/demo");
    expect(screen.queryByTestId("page-403")).not.toBeInTheDocument();
  });

  it("ac2_all_required_codes_are_mandatory", async () => {
    registerRoutes(financeModule);
    const { router } = renderShell(["/finance/receivables"], { account: "admin" });
    await screen.findByTestId("page-403");
    expect(currentLocation(router)).toBe("/403");
    expect(screen.getByTestId("page-403")).toHaveTextContent("finance:receivable:export");
    expect(screen.getByTestId("page-403")).toHaveTextContent("finance/receivables");
  });

  it("ac2_page_chunk_is_not_requested_when_permission_is_missing", async () => {
    const loader = vi.fn(async () => ({
      default: () => <div data-testid="page-secret">secret</div>,
    }));
    registerRoutes({
      module: "secret",
      routes: [
        {
          path: "/secret",
          lazy: loader,
          meta: { titleKey: "route.secret", permissions: ["secret:read"] },
        },
      ],
    });
    renderShell(["/secret"], { account: "viewer" });
    await screen.findByTestId("page-403");
    expect(loader).not.toHaveBeenCalled();
    expect(screen.queryByTestId("page-secret")).not.toBeInTheDocument();
  });

  it("ac2_public_page_without_permissions_passes", async () => {
    registerRoutes({
      module: "open",
      routes: [{ path: "/open", element: <div data-testid="page-open">open</div> }],
    });
    const { router } = renderShell(["/open"], { account: "viewer" });
    await screen.findByTestId("page-open");
    expect(currentLocation(router)).toBe("/open");
  });

  it("ac2_forbidden_page_is_public", async () => {
    const { router } = renderShell(["/403"]);
    await screen.findByTestId("page-403");
    expect(currentLocation(router)).toBe("/403");
  });

  it("ac2_public_page_with_required_codes_is_still_guarded", async () => {
    registerRoutes({
      module: "halfpublic",
      routes: [
        {
          path: "/halfpublic",
          element: <div data-testid="page-halfpublic">half</div>,
          meta: {
            titleKey: "route.halfpublic",
            public: true,
            permissions: ["halfpublic:read"],
          },
        },
      ],
    });
    const { router } = renderShell(["/halfpublic"], { account: "viewer" });
    await screen.findByTestId("page-403");
    expect(currentLocation(router)).toBe("/403");
    expect(screen.getByTestId("page-403")).toHaveTextContent("halfpublic:read");
    expect(screen.queryByTestId("page-halfpublic")).not.toBeInTheDocument();
  });
});
