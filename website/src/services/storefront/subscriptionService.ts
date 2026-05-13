import { apiBaseUrl } from "../../config/api";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type SubscribeEmailInput = {
  email: string;
};

export type SubscribeEmailResult = {
  id: string;
  email: string;
  status: "active" | "unsubscribed";
  createdAt?: string;
};

/** Public — `POST /subscriptions` */
export async function subscribeEmail(input: SubscribeEmailInput): Promise<SubscribeEmailResult> {
  const res = await fetch(`${apiBaseUrl}/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      source: "website-footer",
    }),
  });

  const json = (await res.json()) as ApiEnvelope<SubscribeEmailResult>;
  if (!json || typeof json !== "object") {
    throw new Error("Invalid server response.");
  }
  if (!json.status) {
    throw new Error(json.message || "Request failed.");
  }
  return json.data;
}
