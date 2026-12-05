import { fireEvent, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { bootstrapShell, currentLocation, renderShell } from "./helpers/shell";

describe("AC1 AuthGuard", () => {
  beforeEach(() => {
    bootstrapShell();
  });

  it("ac1_anonymous_redirects_with_encoded_redirect", async () => {
    const { router } = renderShell(["/dashboard"]);
    await screen.findByTestId("page-login");
    expect(currentLocation(router)).toBe("/login?redirect=%2Fdashboard");
  });

  it("ac1_keeps_query_string_in_redirect", async () => {
    const { router } = renderShell(["/dashboard?tab=2&from=menu"]);
    await screen.findByTestId("page-login");
    expect(currentLocation(router)).toBe(
      "/login?redirect=%2Fdashboard%3Ftab%3D2%26from%3Dmenu",
    );
  });

  it("ac1_unencoded_redirect_is_not_used", async () => {
    const { router } = renderShell(["/demo"]);
    await screen.findByTestId("page-login");
    const search = router.state.location.search;
    expect(search).toContain("redirect=%2Fdemo");
    expect(search).not.toContain("redirect=/demo");
  });

  it("ac1_login_returns_to_the_requested_page", async () => {
    const { router } = renderShell(["/dashboard"]);
    await screen.findByTestId("page-login");
    expect(screen.getByTestId("redirect-target")).toHaveTextContent("/dashboard");
    fireEvent.click(screen.getByTestId("login-admin"));
    await screen.findByTestId("page-dashboard");
    expect(router.state.location.pathname).toBe("/dashboard");
    expect(router.state.location.search).toBe("");
  });

  it("ac1_authenticated_user_sees_dashboard_without_redirect", async () => {
    const { router } = renderShell(["/dashboard"], { account: "admin" });
    await screen.findByTestId("page-dashboard");
    expect(currentLocation(router)).toBe("/dashboard");
    expect(screen.queryByTestId("page-login")).not.toBeInTheDocument();
  });

  it("ac1_login_page_stays_public", async () => {
    const { router } = renderShell(["/login"]);
    await screen.findByTestId("page-login");
    expect(currentLocation(router)).toBe("/login");
  });

  it("ac1_redirect_target_survives_login_for_demo_page", async () => {
    const { router } = renderShell(["/login?redirect=%2Fdemo"], { account: "viewer" });
    await screen.findByTestId("page-login");
    expect(screen.getByTestId("redirect-target")).toHaveTextContent("/demo");
    fireEvent.click(screen.getByTestId("login-viewer"));
    await screen.findByTestId("page-403");
    expect(router.state.location.pathname).toBe("/403");
  });
});
