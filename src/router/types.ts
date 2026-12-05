import type { ComponentType, ReactNode } from "react";

export interface RouteMeta {
  /** i18n key of the page title; document.title is this value plus the suffix. */
  titleKey?: string;
  /** Icon name rendered in the workbench menu. */
  icon?: string;
  /** Every code in this list must be held, otherwise the router sends /403. */
  permissions?: string[];
  /** Keep the page out of the workbench menu (detail pages, login, error pages). */
  hideInMenu?: boolean;
  /** i18n key of the breadcrumb label. */
  breadcrumbKey?: string;
  /** Public pages (login, 403, 404) skip the auth guard. */
  public?: boolean;
}

export interface RouteConfig {
  path?: string;
  index?: boolean;
  /** Dynamic import of the page module; each one becomes its own build chunk. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  lazy?: () => Promise<{ default: ComponentType<any> }>;
  element?: ReactNode;
  meta?: RouteMeta;
  children?: RouteConfig[];
  caseSensitive?: boolean;
}

export interface ModuleRoutes {
  /** Module name shown in the menu and in route-conflict errors. */
  module: string;
  routes: RouteConfig[];
}
