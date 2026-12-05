import { registerDemoModule } from "./demo/routes";

/**
 * Module manifest. Adding a business module means adding one line here (or
 * swapping this list for a build-time import.meta.glob collection); the router
 * builder and the shell route file stay untouched.
 */
export function registerAllModules(): void {
  registerDemoModule();
}

export { registerDemoModule };
