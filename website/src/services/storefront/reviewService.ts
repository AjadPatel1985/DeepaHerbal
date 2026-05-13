import { apiBaseUrl } from "../../config/api";
import { getToken } from "./authService";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type CreateReviewPayload = {
  productId: string;
  orderId: string;
  rating: number;
  comment: string;
};

export type UpdateReviewPayload = {
  rating: number;
  comment: string;
};

async function requestReview(path: string, init: RequestInit): Promise<void> {
  const token = getToken();
  if (!token) throw new Error("Please login to submit review.");

  const res = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Request failed (${res.status}).`);
  }

  const json = parsed as ApiEnvelope<unknown>;
  if (!json || typeof json !== "object" || !("status" in json) || json.status !== true) {
    const message = (json as { message?: string })?.message || "Failed to submit review.";
    throw new Error(message);
  }
}

export async function createReview(payload: CreateReviewPayload): Promise<void> {
  return requestReview("/reviews", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateReview(reviewId: string, payload: UpdateReviewPayload): Promise<void> {
  return requestReview(`/reviews/${encodeURIComponent(reviewId)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

