import { apiBaseUrl } from "../../config/api";

export interface WebsiteCategoryItem {
  _id: string;
  name: string;
  slug: string;
  image?: string | null;
}

/**
 * Header categories list.
 * Uses endpoint with page/limit but returns categories array only.
 */
export async function getWebsiteCategories(params: { page?: number; limit?: number } = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, params.limit ?? 50);

  const res = await fetch(`${apiBaseUrl}/categories?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch categories.");
  }

  const body = (await res.json()) as { data?: { categories?: WebsiteCategoryItem[] } } & {
    categories?: WebsiteCategoryItem[];
  };
  const payload = body.data ?? body;
  return Array.isArray(payload.categories) ? payload.categories : [];
}

