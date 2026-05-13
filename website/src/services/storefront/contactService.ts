import { apiBaseUrl } from "../../config/api";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type ContactSubmitInput = {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
};

export type ContactSubmitResult = {
  id: string;
  createdAt?: string;
};

/** Public — `POST /contacts` */
export async function submitContact(input: ContactSubmitInput): Promise<ContactSubmitResult> {
  const res = await fetch(`${apiBaseUrl}/contacts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() ?? "",
      subject: input.subject?.trim() ?? "",
      message: input.message.trim(),
    }),
  });

  const json = (await res.json()) as ApiEnvelope<ContactSubmitResult>;

  if (!json || typeof json !== "object") {
    throw new Error("Invalid server response.");
  }

  if (!json.status) {
    throw new Error(json.message || "Request failed.");
  }

  return json.data;
}
