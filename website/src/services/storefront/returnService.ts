import { apiBaseUrl } from "../../config/api";
import { getToken } from "./authService";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type CreateReturnPayload = {
  orderId: string;
  productId: string;
  qty: number;
  reason: string;
};

export async function createReturnRequest(payload: CreateReturnPayload): Promise<unknown> {
  const token = getToken();
  if (!token) throw new Error("Please login to continue.");

  const res = await fetch(`${apiBaseUrl}/returns`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      orderId: payload.orderId,
      productId: payload.productId,
      qty: payload.qty,
      reason: payload.reason.trim(),
    }),
  });

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Request failed (${res.status}).`);
  }

  const json = parsed as ApiEnvelope<unknown>;
  if (!json || typeof json !== "object") throw new Error("Invalid server response.");
  if (!("status" in json) || json.status !== true) {
    const m = (json as { message?: string }).message;
    throw new Error(m || "Return request failed.");
  }
  return json.data;
}
