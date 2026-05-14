/** Public origin for canonicals and OG URLs (no trailing slash). */
export function siteOrigin(): string {
  const u = String(import.meta.env.VITE_SITE_URL ?? "").trim().replace(/\/$/, "");
  if (u) return u;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function absoluteUrl(path: string): string {
  const origin = siteOrigin();
  const p = path.startsWith("/") ? path : `/${path}`;
  if (!origin) return p;
  return `${origin}${p}`;
}
