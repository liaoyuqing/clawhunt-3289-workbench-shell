import { lazy, Suspense, type ComponentType } from "react";

export interface LazyLoader {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (): Promise<{ default: ComponentType<any> }>;
}

export function RouteSkeleton({ path }: { path: string }) {
  return (
    <div className="route-skeleton" data-testid="route-skeleton" data-route={path} aria-busy="true">
      <div className="route-skeleton__title" />
      <div className="route-skeleton__line" />
      <div className="route-skeleton__line route-skeleton__line--short" />
      <span className="visually-hidden">页面加载中</span>
    </div>
  );
}

// One React.lazy component per route object, created when the router is built and
// NOT inside a render function, otherwise every render would remount the page.
export function createLazyElement(loader: LazyLoader, path: string) {
  const Page = lazy(loader);
  return (
    <Suspense fallback={<RouteSkeleton path={path} />}>
      <Page />
    </Suspense>
  );
}
