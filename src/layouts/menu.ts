import { joinPath } from "../router/registry";
import type { RouteConfig } from "../router/types";

export interface MenuItemModel {
  value: string;
  titleKey: string;
  icon?: string;
}

/**
 * Flattens route configs into menu entries. hideInMenu pages (login, 403, 404,
 * detail pages) never show up; routes without children are the leaves.
 */
export function buildMenuItems(routes: RouteConfig[], parentPath = ""): MenuItemModel[] {
  const items: MenuItemModel[] = [];
  for (const route of routes) {
    if (route.index || !route.path || route.path.includes("*")) continue;
    const fullPath = joinPath(parentPath, route.path);
    if (route.meta?.hideInMenu) continue;
    if (route.children && route.children.length > 0) {
      items.push(...buildMenuItems(route.children, fullPath));
      continue;
    }
    if (!route.meta?.titleKey) continue;
    items.push({ value: fullPath, titleKey: route.meta.titleKey, icon: route.meta.icon });
  }
  return items;
}
