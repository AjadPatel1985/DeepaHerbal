import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

function unwrap<T>(res: { data?: unknown }): T {
  const body = res.data as { data?: T } & T;
  return (body?.data ?? body) as T;
}

export interface WebsiteProduct {
  _id: string;
  name: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  images?: string[];
  price: number;
  mrp?: number | null;
  stockQuantity?: number;
  unit?: string;
  ratingAverage?: number;
  reviewCount?: number;
  isActive?: boolean;
  category?: {
    _id: string;
    name: string;
    slug?: string;
    image?: string | null;
  } | null;
}

export interface WebsiteProductsResult {
  products: WebsiteProduct[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function listWebsiteProducts(params: { page?: number; limit?: number } = {}): Promise<WebsiteProductsResult> {
  const { page = 1, limit = 24 } = params;
  const res = await api.get(ENDPOINTS.products.root, { params: { page, limit } });
  const data = unwrap<{
    products?: WebsiteProduct[];
    pagination?: {
      totalRecords?: number;
      currentPage?: number;
      totalPages?: number;
      pageSize?: number;
    };
  }>(res);
  const products = Array.isArray(data.products) ? data.products : [];
  const p = data.pagination ?? {};
  return {
    products,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

