/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_ROUTE_CONFLICT_DEMO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
