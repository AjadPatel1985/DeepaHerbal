import { apiBaseUrl } from "../../config/api";
import { getToken } from "./authService";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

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

export type CheckoutDraftResponse = {
  draftId: string;
};

export async function createStripeCheckoutDraft(
  shippingAddress: {
    fullName: string;
    phone: string;
    line1: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  },
  options?: { couponCode?: string }
): Promise<CheckoutDraftResponse> {
  return requestWithAuth<CheckoutDraftResponse>("/payments/stripe/checkout-draft", {
    method: "POST",
    body: JSON.stringify({
      shippingAddress,
      ...(options?.couponCode?.trim() ? { couponCode: options.couponCode.trim() } : {}),
    }),
  });
}

export type CheckoutSessionResponse = {
  url: string;
  sessionId: string;
};

export async function createStripeCheckoutSession(payload: {
  draftId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<CheckoutSessionResponse> {
  return requestWithAuth<CheckoutSessionResponse>("/payments/stripe/create-session", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type SessionOrderResult = {
  orderNumber: string;
  paymentStatus: string;
  grandTotal: number;
  orderStatus: string;
  createdAt?: string;
  transactionId?: string;
};

export async function getStripeSessionOrder(sessionId: string): Promise<SessionOrderResult> {
  const qp = new URLSearchParams({ session_id: sessionId });
  return requestWithAuth<SessionOrderResult>(`/payments/stripe/session-result?${qp.toString()}`, {
    method: "GET",
  });
}
