import { apiBaseUrl } from "../../config/api";

export interface WebsiteProductItem {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  images?: string[];
  price: number;
  mrp?: number | null;
  ratingAverage?: number;
  reviewCount?: number;
  category?: {
    _id: string;
    name: string;
    slug?: string;
    image?: string | null;
  } | null;
}

export interface WebsiteProductDetail extends WebsiteProductItem {
  concern?: string;
  productType?: string;
  stockQuantity?: number;
  unit?: string;
  content?: string;
  reviews?: WebsiteReviewItem[];
  relatedProducts?: WebsiteProductItem[];
}

export interface WebsiteReviewItem {
  _id: string;
  rating: number;
  comment?: string;
  createdAt?: string;
  user?: {
    name?: string;
    profileImage?: string;
  } | null;
}

export interface WebsiteProductsResponse {
  products: WebsiteProductItem[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export interface WebsiteReviewsResponse {
  reviews: WebsiteReviewItem[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function getWebsiteProducts(
  params: {
    page?: number;
    limit?: number;
    search?: string;
    sort?: string;
    categorySlug?: string;
    categorySlugs?: string[];
  } = {},
) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, params.limit ?? 24);
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const search = params.search?.trim();
  if (search) query.set("search", search);
  if (params.sort?.trim()) query.set("sort", params.sort.trim());
  const categorySlug = params.categorySlug?.trim();
  if (categorySlug) query.set("categorySlug", categorySlug);
  if (params.categorySlugs?.length) {
    query.set("categorySlugs", params.categorySlugs.map((s) => s.trim()).filter(Boolean).join(","));
  }

  const url = `${apiBaseUrl}/products?${query.toString()}`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch products.");
  }

  const body = (await res.json()) as {
    data?: WebsiteProductsResponse;
    products?: WebsiteProductItem[];
    pagination?: WebsiteProductsResponse["pagination"];
  };
  const payload = body.data ?? body;
  return {
    products: Array.isArray(payload.products) ? payload.products : [],
    pagination: payload.pagination ?? {
      totalRecords: 0,
      currentPage: page,
      totalPages: 1,
      pageSize: limit,
    },
  } as WebsiteProductsResponse;
}

export async function getWebsiteProductBySlug(slug: string) {
  const res = await fetch(`${apiBaseUrl}/products/slug/${encodeURIComponent(slug)}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch product detail.");
  }
  const body = (await res.json()) as { data?: WebsiteProductDetail } & WebsiteProductDetail;
  return (body.data ?? body) as WebsiteProductDetail;
}

export async function getWebsiteProductById(productId: string) {
  const res = await fetch(`${apiBaseUrl}/products/${encodeURIComponent(productId)}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch product detail.");
  }
  const body = (await res.json()) as { data?: WebsiteProductDetail } & WebsiteProductDetail;
  return (body.data ?? body) as WebsiteProductDetail;
}

export interface WebsiteHomeReviewItem extends WebsiteReviewItem {
  product?: {
    _id?: string;
    name?: string;
    slug?: string;
  } | null;
}

export async function getRecentPublicReviews(params: { limit?: number } = {}): Promise<{ reviews: WebsiteHomeReviewItem[] }> {
  const limit = Math.max(1, Math.min(50, params.limit ?? 12));
  const res = await fetch(`${apiBaseUrl}/reviews/recent?limit=${encodeURIComponent(String(limit))}`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error("Failed to fetch reviews.");
  }
  const body = (await res.json()) as { data?: { reviews?: WebsiteHomeReviewItem[] }; reviews?: WebsiteHomeReviewItem[] };
  const payload = body.data ?? body;
  const list = Array.isArray(payload.reviews) ? payload.reviews : [];
  return { reviews: list };
}

export async function getWebsiteProductReviews(productId: string, params: { page?: number; limit?: number } = {}) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.max(1, params.limit ?? 10);
  const res = await fetch(
    `${apiBaseUrl}/reviews/product/${encodeURIComponent(productId)}?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
    { headers: { Accept: "application/json" } },
  );

  if (!res.ok) {
    throw new Error("Failed to fetch reviews.");
  }
  const body = (await res.json()) as { data?: WebsiteReviewsResponse } & WebsiteReviewsResponse;
  const payload = body.data ?? body;
  return {
    reviews: Array.isArray(payload.reviews) ? payload.reviews : [],
    pagination: payload.pagination ?? {
      totalRecords: 0,
      currentPage: page,
      totalPages: 1,
      pageSize: limit,
    },
  } as WebsiteReviewsResponse;
}

