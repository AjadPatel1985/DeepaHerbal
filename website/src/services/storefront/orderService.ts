import { apiBaseUrl } from "../../config/api";
import { getToken } from "./authService";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type CreateOrderPayload = {
  paymentMethod: "cod" | "online_pending" | "stripe";
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  /** Normalized coupon code; server re-validates against cart subtotal. */
  couponCode?: string;
};

export type OrderLine = {
  productId: string;
  name: string;
  qty: number;
  unitPrice?: number;
  lineTotal?: number;
  image?: string | null;
  myReview?: {
    _id: string;
    rating: number;
    comment: string;
    createdAt?: string;
    updatedAt?: string;
  } | null;
};

export type OrderDto = {
  _id: string;
  orderNumber: string;
  paymentMethod: "cod" | "online_pending" | "stripe";
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  shippingFee: number;
  /** Coupon discount applied to subtotal (0 if none). */
  discountAmount?: number;
  /** Normalized coupon code when a discount was applied. */
  couponCode?: string;
  grandTotal: number;
  items: OrderLine[];
  createdAt?: string;
};

export type OrdersPagination = {
  totalRecords: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
};

export type MyOrdersResponse = {
  orders: OrderDto[];
  pagination: OrdersPagination;
};

/** Full order from GET /orders/:id (owner). */
export type OrderShippingAddress = {
  label?: string;
  fullName?: string;
  phone?: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  country?: string;
  deliveryNotes?: string;
};

export type OrderDetailDto = OrderDto & {
  user?: string;
  shippingAddress: OrderShippingAddress;
  updatedAt?: string;
};

async function requestWithAuth<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  if (!token) throw new Error("Please login to continue.");

  const res = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Request failed (${res.status}).`);
  }

  const json = parsed as ApiEnvelope<T>;
  if (!json || typeof json !== "object") throw new Error("Invalid server response.");
  if (!("status" in json) || json.status !== true) {
    const m = (json as { message?: string }).message;
    throw new Error(m || "Request failed.");
  }
  return json.data;
}

export async function createOrder(payload: CreateOrderPayload): Promise<OrderDto> {
  return requestWithAuth<OrderDto>("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMyOrders(page = 1, limit = 20): Promise<MyOrdersResponse> {
  const qp = new URLSearchParams({
    page: String(Math.max(1, page)),
    limit: String(Math.max(1, limit)),
  });
  return requestWithAuth<MyOrdersResponse>(`/orders/me?${qp.toString()}`, { method: "GET" });
}

export async function getOrderById(orderId: string): Promise<OrderDetailDto> {
  return requestWithAuth<OrderDetailDto>(`/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
}

