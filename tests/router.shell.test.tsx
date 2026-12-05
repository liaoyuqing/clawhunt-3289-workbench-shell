import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { render } from "@testing-library/react";
import { normalizeBasePath, resolveRuntimeConfig } from "../src/config/runtime";
import { translateTitle } from "../src/i18n";
import { RouteSkeleton } from "../src/router/lazy-page";
import { buildMenuItems } from "../src/layouts/menu";
import { dashboardRoute } from "../src/router/dashboard-route";
import { getRegisteredRoutes } from "../src/router/registry";
import { bootstrapShell, currentLocation, renderShell } from "./helpers/shell";

describe("工作台外壳", () => {
  beforeEach(() => {
    bootstrapShell();
    document.title = "会员空间平台";
  });

  it("shell_sets_document_title_from_meta_titleKey", async () => {
    renderShell(["/dashboard"], { account: "admin" });
    await screen.findByTestId("page-dashboard");
    expect(document.title).toBe("工作台首页 - 会员空间平台");
  });

  it("shell_sets_module_page_title", async () => {
    renderShell(["/demo"], { account: "admin" });
    await screen.findByTestId("page-demo");
    expect(document.title).toBe("模块接入示例 - 会员空间平台");
  });

  it("shell_unknown_path_renders_404", async () => {
    const { router } = renderShell(["/no-such-page"]);
    await screen.findByTestId("page-404");
    expect(currentLocation(router)).toBe("/no-such-page");
    expect(document.title).toBe("页面不存在 - 会员空间平台");
  });

  it("shell_redirects_root_to_dashboard", async () => {
    const { router } = renderShell(["/"], { account: "admin" });
    await screen.findByTestId("page-dashboard");
    expect(router.state.location.pathname).toBe("/dashboard");
  });

  it("shell_mounts_workbench_layout_and_menu", async () => {
    renderShell(["/dashboard"], { account: "admin" });
    await screen.findByTestId("page-dashboard");
    expect(screen.getByTestId("workbench-layout")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-/dashboard")).toHaveTextContent("工作台首页");
    expect(screen.getByTestId("menu-item-/demo")).toHaveTextContent("模块接入示例");
    expect(screen.getByTestId("current-user")).toHaveTextContent("空间管理员");
  });

  it("shell_serves_dashboard_under_runtime_base_path", async () => {
    const { router } = renderShell(["/console/dashboard"], {
      account: "admin",
      baseUrl: "/console",
    });
    await screen.findByTestId("page-dashboard");
    expect(router.state.location.pathname).toBe("/console/dashboard");
    expect(document.title).toBe("工作台首页 - 会员空间平台");
  });

  it("shell_normalizes_base_path_variants", () => {
    expect(normalizeBasePath("")).toBe("");
    expect(normalizeBasePath("/")).toBe("");
    expect(normalizeBasePath("console")).toBe("/console");
    expect(normalizeBasePath("/console/")).toBe("/console");
    expect(normalizeBasePath("/console//")).toBe("/console");
    expect(normalizeBasePath(" /console/v2/ ")).toBe("/console/v2");
  });

  it("shell_resolve_runtime_config_applies_defaults", () => {
    expect(resolveRuntimeConfig(undefined)).toEqual({
      basePath: "",
      apiBaseUrl: "/api",
      locale: "zh-CN",
      titleSuffix: "会员空间平台",
    });
    const custom = resolveRuntimeConfig({
      basePath: "/console/",
      apiBaseUrl: "/console/api",
      locale: "zh-CN",
      titleSuffix: "会员空间平台",
    });
    expect(custom.basePath).toBe("/console");
    expect(custom.apiBaseUrl).toBe("/console/api");
  });

  it("shell_translate_title_falls_back_to_the_key", () => {
    expect(translateTitle("route.dashboard")).toBe("工作台首页 - 会员空间平台");
    expect(translateTitle("route.unknown")).toBe("route.unknown - 会员空间平台");
    expect(translateTitle(undefined)).toBe("会员空间平台");
  });

  it("shell_menu_items_skip_hidden_routes", () => {
    const items = buildMenuItems([
      dashboardRoute,
      { path: "/hidden", meta: { titleKey: "route.hidden", hideInMenu: true } },
      ...getRegisteredRoutes(),
    ]);
    expect(items.map((item) => item.value)).toEqual(["/dashboard", "/demo"]);
    expect(items.map((item) => item.titleKey)).toEqual(["route.dashboard", "route.demo"]);
  });

  it("shell_skeleton_has_route_marker", () => {
    render(createElement(RouteSkeleton, { path: "/dashboard" }));
    const skeleton = screen.getByTestId("route-skeleton");
    expect(skeleton).toHaveAttribute("data-route", "/dashboard");
    expect(skeleton).toHaveAttribute("aria-busy", "true");
  });
});
