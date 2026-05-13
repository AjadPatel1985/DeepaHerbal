/** Same variable as backend mount: `app.use('/api/v1', router)`. */
export const apiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:7000/api/v1";

/** Origin for static files e.g. `/uploads/...`. */
export function apiOrigin(): string {
  return apiBaseUrl.replace(/\/api\/v1$/i, "") || "http://localhost:7000";
}
