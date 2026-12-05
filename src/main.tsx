import React from "react";
import ReactDOM from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "tdesign-react/es/style/index.css";
import "./styles.css";
import { loadRuntimeConfig } from "./config/runtime";
import { BootError } from "./dev/BootError";
import { registerAllModules } from "./modules";
import { registerConflictDemoModule } from "./modules/conflict-demo/routes";
import { createAppRouter } from "./router/build";

async function bootstrap(): Promise<void> {
  const container = document.getElementById("root");
  if (!container) throw new Error("[bootstrap] #root 容器不存在");

  try {
    registerAllModules();
    if (import.meta.env.VITE_ROUTE_CONFLICT_DEMO === "1") {
      registerConflictDemoModule();
    }
  } catch (error) {
    // Dev mode conflict: fail fast and show the exact message instead of a blank page.
    ReactDOM.createRoot(container).render(<BootError error={error} />);
    return;
  }

  const config = await loadRuntimeConfig();
  const router = createAppRouter(config);
  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <RouterProvider router={router} />
    </React.StrictMode>,
  );
}

void bootstrap();
