import { apiBaseUrl } from "../../config/api";
import { getToken } from "./authService";

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

export type SupportStatus = "Open" | "In Progress" | "Closed";
export type SupportPriority = "High" | "Medium" | "Low";

export type SupportTicket = {
  _id: string;
  title: string;
  message: string;
  attachment?: string;
  status: SupportStatus;
  priority: SupportPriority;
  openDate?: string;
  createdAt?: string;
};

export type SupportReply = {
  _id?: string;
  message: string;
  replyDate?: string;
  repliedBy?: { _id?: string; name?: string; email?: string } | null;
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
  if (!json || typeof json !== "object" || !("status" in json) || json.status !== true) {
    const message = (json as { message?: string })?.message || "Request failed.";
    throw new Error(message);
  }
  return json.data;
}

export async function getSupportTickets(page = 1, limit = 10) {
  const qp = new URLSearchParams({
    page: String(Math.max(1, page)),
    limit: String(Math.max(1, limit)),
  });
  return requestWithAuth<{
    tickets: SupportTicket[];
    pagination: { totalRecords: number; currentPage: number; totalPages: number; pageSize: number };
  }>(`/support/tickets?${qp.toString()}`, { method: "GET" });
}

export async function createSupportTicket(input: {
  title: string;
  message: string;
  priority: SupportPriority;
  receiverRole?: string;
  attachment?: File | null;
}) {
  const token = getToken();
  if (!token) throw new Error("Please login to continue.");

  const fd = new FormData();
  fd.append("title", input.title.trim());
  fd.append("message", input.message.trim());
  fd.append("priority", input.priority);
  fd.append("receiverRole", input.receiverRole || "admin");
  if (input.attachment) {
    fd.append("attachment", input.attachment);
  }

  const res = await fetch(`${apiBaseUrl}/support/tickets`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: fd,
  });

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text || `Request failed (${res.status}).`);
  }

  const json = parsed as ApiEnvelope<SupportTicket>;
  if (!json || typeof json !== "object" || !("status" in json) || json.status !== true) {
    const message = (json as { message?: string })?.message || "Request failed.";
    throw new Error(message);
  }
  return json.data;
}

export async function getSupportTicketById(ticketId: string) {
  return requestWithAuth<{ ticket: SupportTicket; replies: SupportReply[] }>(`/support/tickets/${encodeURIComponent(ticketId)}`, {
    method: "GET",
  });
}

export async function replySupportTicket(ticketId: string, message: string) {
  return requestWithAuth<{ ticket: SupportTicket; replies: SupportReply[] }>("/support/tickets/reply", {
    method: "POST",
    body: JSON.stringify({ ticketId, message }),
  });
}

export async function updateSupportStatus(ticketId: string, status: SupportStatus) {
  return requestWithAuth<SupportTicket>(`/support/tickets/${encodeURIComponent(ticketId)}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

