/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_PROJECT_NAME: string;
  readonly VITE_SITE_URL?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_SHIPPING_FEE_DEFAULT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
