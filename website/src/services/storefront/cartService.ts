import { apiBaseUrl } from "../../config/api";
import { resolveProductImageUrl } from "../../utils/resolveProductImageUrl";
import { getToken } from "./authService";
import {
  clearGuestCartMergePending,
  getCartSessionId,
  getOrCreateCartSessionId,
  isGuestCartMergePending,
  rotateCartSessionId,
} from "./cartGuestSession";

export { getCartSessionId, getOrCreateCartSessionId, rotateCartSessionId } from "./cartGuestSession";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

type CartApiLine = {
  product: string;
  quantity: number;
  unitPrice: number;
  title: string;
  image?: string | null;
};

type CartApiPayload = {
  items: CartApiLine[];
  subtotal: number;
  itemCount: number;
};

export type SyncedCartItem = {
  id: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  mrp?: number | null;
  quantity: number;
};

export type SyncedCart = {
  items: SyncedCartItem[];
  subtotal: number;
  itemCount: number;
};

function toSyncedCart(data: CartApiPayload): SyncedCart {
  return {
    items: (data.items || []).map((x) => ({
      id: String(x.product),
      slug: String(x.product),
      name: x.title,
      image: resolveProductImageUrl(x.image),
      price: Number(x.unitPrice || 0),
      quantity: Number(x.quantity || 0),
      mrp: null,
    })),
    subtotal: Number(data.subtotal || 0),
    itemCount: Number(data.itemCount || 0),
  };
}

function parseCartEnvelope(text: string, res: Response): SyncedCart {
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Cart request failed (${res.status}).`);
  }

  const json = parsed as ApiEnvelope<CartApiPayload>;
  if (!json || typeof json !== "object" || !("status" in json) || json.status !== true) {
    const message = (json as { message?: string })?.message || "Cart request failed.";
    throw new Error(message);
  }

  return toSyncedCart(json.data);
}

async function requestCart(path: string, init?: RequestInit): Promise<SyncedCart> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  } else {
    headers["X-Cart-Session"] = getOrCreateCartSessionId();
  }

  const res = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
  });

  const text = await res.text();
  return parseCartEnvelope(text, res);
}

/**
 * If the user just logged in or registered (`isGuestCartMergePending`), merges the guest cart into the customer cart.
 * Clears the pending flag and rotates the guest session id only after a successful merge.
 */
export async function mergeGuestCartAfterAuth(): Promise<SyncedCart | null> {
  const token = getToken();
  if (!token || !isGuestCartMergePending()) return null;

  const guestId = getCartSessionId();
  if (!guestId) {
    clearGuestCartMergePending();
    return null;
  }

  const res = await fetch(`${apiBaseUrl}/cart/merge`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ guestSessionId: guestId }),
  });

  const text = await res.text();
  const cart = parseCartEnvelope(text, res);
  clearGuestCartMergePending();
  rotateCartSessionId();
  return cart;
}

export async function getCart(): Promise<SyncedCart> {
  return requestCart("/cart", { method: "GET" });
}

export async function addCartItem(productId: string, quantity: number): Promise<SyncedCart> {
  return requestCart("/cart/items", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export async function updateCartItem(productId: string, quantity: number): Promise<SyncedCart> {
  return requestCart(`/cart/items/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export async function removeCartItem(productId: string): Promise<SyncedCart> {
  return requestCart(`/cart/items/${encodeURIComponent(productId)}`, { method: "DELETE" });
}

export async function clearCartItems(): Promise<SyncedCart> {
  return requestCart("/cart", { method: "DELETE" });
}

