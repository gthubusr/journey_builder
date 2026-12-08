/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_TENANT_ID?: string;
  readonly VITE_BLUEPRINT_ID?: string;
  readonly VITE_API_TIMEOUT_MS?: string;
  readonly VITE_PREFILL_DATA_SOURCES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
