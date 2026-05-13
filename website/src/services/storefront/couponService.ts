import { apiBaseUrl } from "../../config/api";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type ValidateCouponResult = {
  valid: boolean;
  discountAmount: number;
  message?: string;
  code?: string;
  title?: string;
  discountType?: string;
};

/**
 * Public endpoint — preview discount for the current cart subtotal.
 */
export async function validateCoupon(subtotal: number, code: string): Promise<ValidateCouponResult> {
  const res = await fetch(`${apiBaseUrl}/coupons/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subtotal, code: code.trim() }),
  });

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Request failed (${res.status}).`);
  }

  const json = parsed as ApiEnvelope<ValidateCouponResult>;
  if (!json || typeof json !== "object") throw new Error("Invalid server response.");
  if (!("status" in json) || json.status !== true) {
    const m = (json as { message?: string }).message;
    throw new Error(m || "Request failed.");
  }
  return json.data as ValidateCouponResult;
}
