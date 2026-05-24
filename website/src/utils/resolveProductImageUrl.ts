import { apiOrigin } from "../config/api";

/** Placeholder when no product image (matches PDP neutral SVG). */
const MISSING_PRODUCT_IMAGE =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect fill="#f1f3f4" width="100%" height="100%"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="14">No image</text></svg>',
  );

/** Turn API relative upload paths into absolute URLs (same rules as product detail). */
export function resolveProductImageUrl(path?: string | null): string {
  if (!path?.trim()) return MISSING_PRODUCT_IMAGE;
  const s = path.trim();
  if (s.startsWith("http://") || s.startsWith("https://") || s.startsWith("data:")) return s;
  return `${apiOrigin()}/uploads/${s.replace(/^\/+/, "")}`;
}
