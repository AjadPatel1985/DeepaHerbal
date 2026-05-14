/** Static assets under `public/`. */
export const logoMarkSrc = "/images/logo-mark.svg";

/**
 * Storefront brand name from `.env`: `VITE_PROJECT_NAME` or `PROJECT_NAME`
 * (see `vite.config.ts`; defaults to DeepaHerbal).
 */
export const projectName: string =
  String(import.meta.env.VITE_PROJECT_NAME ?? "").trim() || "DeepaHerbal";

/** Default `document.title` before any route-specific updates. */
export const siteDocumentTitle = `${projectName} — Herbal & Ayurveda`;
