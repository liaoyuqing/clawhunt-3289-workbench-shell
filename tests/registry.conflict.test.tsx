import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerDemoModule } from "../src/modules/demo/routes";
import {
  getRegisteredModules,
  getRouteOwner,
  registerRoutes,
  resetRouteRegistry,
} from "../src/router/registry";
import { bootstrapShell, renderShell } from "./helpers/shell";

describe("AC4 registerRoutes 冲突检测", () => {
  beforeEach(() => {
    bootstrapShell();
  });

  it("ac4_conflict_throws_in_dev", () => {
    expect(() =>
      registerRoutes({ module: "crm", routes: [{ path: "/demo" }] }),
    ).toThrow(/route-conflict/);
  });

  it("ac4_conflict_message_names_path_and_both_modules", () => {
    let message = "";
    try {
      registerRoutes({
        module: "crm",
        routes: [{ path: "/demo", meta: { titleKey: "crm.demo" } }],
      });
    } catch (error) {
      message = (error as Error).message;
    }
    expect(message).toContain("[route-conflict]");
    expect(message).toContain("/demo");
    expect(message).toContain("已由 demo 注册");
    expect(message).toContain("crm");
  });

  it("ac4_conflict_with_shell_path_is_detected", () => {
    expect(() =>
      registerRoutes({ module: "crm", routes: [{ path: "/dashboard" }] }),
    ).toThrow(/\/dashboard 已由 shell 注册/);
  });

  it("ac4_duplicate_path_inside_one_module_is_detected", () => {
    expect(() =>
      registerRoutes({
        module: "crm",
        routes: [{ path: "/crm/members" }, { path: "/crm/members" }],
      }),
    ).toThrow(/route-conflict/);
  });

  it("ac4_nested_path_conflict_is_detected", () => {
    registerRoutes({
      module: "crm",
      routes: [{ path: "/crm", children: [{ path: "members" }] }],
    });
    expect(() =>
      registerRoutes({ module: "crm-next", routes: [{ path: "/crm/members" }] }),
    ).toThrow(/route-conflict/);
  });

  it("ac4_production_mode_keeps_first_registrant", () => {
    const errors: string[] = [];
    const result = registerRoutes(
      { module: "crm", routes: [{ path: "/demo", meta: { titleKey: "crm.demo" } }] },
      { strict: false, logger: { error: (message: string) => errors.push(message) } },
    );
    expect(result).toBe(false);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("[route-conflict]");
    expect(getRouteOwner("/demo")).toBe("demo");
    expect(getRegisteredModules()).not.toContain("crm");
  });

  it("ac4_production_mode_still_registers_non_conflicting_routes", () => {
    const result = registerRoutes(
      {
        module: "crm",
        routes: [{ path: "/demo" }, { path: "/crm/leads", meta: { titleKey: "crm.leads" } }],
      },
      { strict: false, logger: { error: () => undefined } },
    );
    expect(result).toBe(false);
    expect(getRouteOwner("/crm/leads")).toBe("crm");
  });

  it("ac4_new_module_registers_without_touching_shell_routes", async () => {
    expect(
      registerRoutes({
        module: "crm",
        routes: [
          {
            path: "/crm/members",
            element: <div data-testid="page-crm-members">会员列表</div>,
            meta: { titleKey: "crm.members", permissions: ["member:member:read"] },
          },
        ],
      }),
    ).toBe(true);
    const { router } = renderShell(["/crm/members"], { account: "admin" });
    await screen.findByTestId("page-crm-members");
    expect(router.state.location.pathname).toBe("/crm/members");
    expect(screen.getByText("会员列表")).toBeInTheDocument();
  });

  it("ac4_registry_reset_drops_module_ownership", () => {
    resetRouteRegistry();
    expect(getRegisteredModules()).toEqual([]);
    expect(getRouteOwner("/demo")).toBeUndefined();
    expect(registerDemoModule()).toBe(true);
    expect(getRouteOwner("/demo")).toBe("demo");
  });
});
