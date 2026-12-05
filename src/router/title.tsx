import { useEffect } from "react";
import { translateTitle } from "../i18n";

/**
 * document.title = translated meta.titleKey + " - 会员空间平台". Mounted next to
 * the guard so the tab title is correct even while the page chunk is loading.
 */
export function RouteTitle({ titleKey }: { titleKey?: string }) {
  useEffect(() => {
    if (!titleKey) return;
    document.title = translateTitle(titleKey);
  }, [titleKey]);
  return null;
}
