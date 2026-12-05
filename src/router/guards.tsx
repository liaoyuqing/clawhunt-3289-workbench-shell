import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { missingPermissions, usePermissions, useSession } from "../auth/session";

/**
 * Anonymous visitors are sent to the login page and come back to exactly the page
 * they asked for: /dashboard -> /login?redirect=%2Fdashboard (encodeURIComponent
 * is mandatory, a raw "/" in the query string is re-decoded by some proxies).
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const session = useSession();
  const location = useLocation();
  if (session.status !== "authenticated") {
    const target = location.pathname + location.search;
    return <Navigate to={"/login?redirect=" + encodeURIComponent(target)} replace />;
  }
  return <>{children}</>;
}

/**
 * meta.permissions is an AND list: every code must be held. A single missing code
 * sends the user to /403 and nothing of the page chunk is rendered or fetched.
 */
export function PermissionGuard({
  permissions,
  children,
}: {
  permissions?: readonly string[];
  children: ReactNode;
}) {
  const held = usePermissions();
  const location = useLocation();
  const missing = missingPermissions(permissions, held);
  if (missing.length > 0) {
    return (
      <Navigate
        to="/403"
        replace
        state={{ from: location.pathname, missing, required: permissions }}
      />
    );
  }
  return <>{children}</>;
}
