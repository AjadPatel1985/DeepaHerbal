import type { AuthUser, UserAddress } from "../../types/auth";

import { apiBaseUrl, apiOrigin } from "../../config/api";
import { markGuestCartMergePending } from "./cartGuestSession";

const TOKEN_KEY = "pharma_auth_token";

export { apiBaseUrl, apiOrigin } from "../../config/api";

export function profileImageUrl(filename: string | null | undefined): string | null {
  if (!filename || typeof filename !== "string") return null;
  return `${apiOrigin()}/uploads/${filename}`;
}

type ApiEnvelope<T> =
  | { status: true; message: string; data: T }
  | { status: false; message: string; error?: string };

function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function persistSession(token: string | null, user: AuthUser | null): void {
  try {
    if (!token || !user) {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(`${TOKEN_KEY}_user`);
      return;
    }
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(`${TOKEN_KEY}_user`, JSON.stringify(user));
  } catch {
    // ignore
  }
}

export function getToken(): string | null {
  return getStoredToken();
}

/** Clear token and cached user without calling the API. */
export function clearSession(): void {
  persistSession(null, null);
}

async function requestJson<T>(
  path: string,
  init: RequestInit & { skipAuth?: boolean } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getStoredToken();
  if (!init.skipAuth && token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl}${path}`, { ...init, headers });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error";
    throw new Error(`${msg}. Check VITE_API_BASE_URL and that the backend is running.`);
  }

  const text = await res.text();
  let parsed: unknown;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(
      text ? `Unexpected response (${res.status}): ${text.slice(0, 120)}` : `Empty response (${res.status}).`,
    );
  }

  const json = parsed as ApiEnvelope<T>;

  if (!json || typeof json !== "object") {
    throw new Error("Invalid server response.");
  }

  if (!json.status) {
    throw new Error(json.message || "Request failed.");
  }

  return json.data;
}

function stripUser(data: Record<string, unknown>): AuthUser {
  const { token: _t, password: _p, ...rest } = data;
  return rest as AuthUser;
}

export type RegisterInput = {
  name: string;
  email: string;
  phone?: string;
  password: string;
  profileImage?: File | null;
};

/** Multipart signup — maps `phone` to `mobileNo` for backend compatibility (extra fields ignored). */
export const register = async (input: RegisterInput): Promise<{ user: AuthUser; token: string }> => {
  const fd = new FormData();
  fd.append("name", input.name.trim());
  fd.append("email", input.email.trim().toLowerCase());
  fd.append("password", input.password);
  if (input.phone?.trim()) fd.append("mobileNo", input.phone.trim());
  if (input.profileImage) fd.append("profileImage", input.profileImage);
  fd.append("role", "customer");

  const headers = new Headers();
  const res = await fetch(`${apiBaseUrl}/auth/register`, { method: "POST", body: fd, headers });
  const json = (await res.json()) as ApiEnvelope<Record<string, unknown> & { token?: string }>;

  if (!json.status || !json.data?.token) {
    throw new Error(!json.status ? json.message : "Registration failed.");
  }

  const user = stripUser(json.data);
  const token = String(json.data.token);
  persistSession(token, user);
  markGuestCartMergePending();
  return { user, token };
};

export const login = async (emailRaw: string, password: string): Promise<{ user: AuthUser; token: string }> => {
  const data = await requestJson<Record<string, unknown> & { token?: string }>("/auth/login", {
    method: "POST",
    skipAuth: true,
    body: JSON.stringify({
      email: emailRaw.trim().toLowerCase(),
      password,
    }),
  });

  if (!data.token) throw new Error("Login response missing token.");
  const user = stripUser(data);
  const token = String(data.token);
  persistSession(token, user);
  markGuestCartMergePending();
  return { user, token };
};

export const logout = async (): Promise<void> => {
  try {
    await requestJson<unknown>("/auth/logout", { method: "POST" });
  } catch {
    // still clear locally if token expired or network error
  } finally {
    clearSession();
  }
};

export const fetchMe = async (): Promise<AuthUser> => {
  const data = await requestJson<AuthUser>("/auth/me");
  const token = getStoredToken();
  if (token) persistSession(token, data);
  return data;
};

export type UpdateProfileInput = {
  name?: string;
  email?: string;
  mobileNo?: string;
  password?: string;
  profileImage?: File | null;
};

export const updateProfile = async (input: UpdateProfileInput): Promise<AuthUser> => {
  const fd = new FormData();
  if (input.name != null) fd.append("name", input.name);
  if (input.email != null) fd.append("email", input.email);
  if (input.mobileNo != null) fd.append("mobileNo", input.mobileNo);
  if (input.password != null && input.password.trim() !== "") fd.append("password", input.password);
  if (input.profileImage) fd.append("profileImage", input.profileImage);

  const headers = new Headers();
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(`${apiBaseUrl}/auth/me`, { method: "PATCH", body: fd, headers });
  const json = (await res.json()) as ApiEnvelope<Record<string, unknown>>;

  if (!json.status) {
    throw new Error(json.message || "Update failed.");
  }

  const user = stripUser(json.data as Record<string, unknown>);
  const t = getStoredToken();
  if (t) persistSession(t, user);
  return user;
};

export async function updateMyAddresses(addresses: UserAddress[]): Promise<AuthUser> {
  const data = await requestJson<AuthUser>("/auth/me/addresses", {
    method: "PATCH",
    body: JSON.stringify({ addresses }),
  });
  const t = getStoredToken();
  if (t) persistSession(t, data);
  return data;
}

/**
 * `POST /auth/forgot-password` — public, JSON `{ email }`.
 * Backend may return HTTP 404 with `{ status: true, message: "Email address not found." }`; we surface that as an error.
 */
export async function forgotPassword(emailRaw: string): Promise<string> {
  const email = emailRaw.trim().toLowerCase();
  if (!email) throw new Error("Email is required.");

  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl}/auth/forgot-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error";
    throw new Error(`${msg}. Check VITE_API_BASE_URL and that the backend is running.`);
  }

  const text = await res.text();
  let parsed: { status?: boolean; message?: string };
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text.slice(0, 120) || `Request failed (${res.status}).`);
  }

  if (parsed.status === false) {
    throw new Error(parsed.message || "Request failed.");
  }

  if (res.status === 404 || res.status >= 400) {
    throw new Error(parsed.message || "Request failed.");
  }

  return parsed.message ?? "If an account exists for this email, you will receive reset instructions.";
}

/**
 * `POST /auth/reset-password` — public, JSON `{ token, password }`.
 */
export async function resetPassword(tokenRaw: string, password: string): Promise<string> {
  const token = tokenRaw.trim();
  if (!token) throw new Error("Reset token is required.");
  if (!password || password.length < 6) throw new Error("Password must be at least 6 characters.");

  let res: Response;
  try {
    res = await fetch(`${apiBaseUrl}/auth/reset-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Network error";
    throw new Error(`${msg}. Check VITE_API_BASE_URL and that the backend is running.`);
  }

  const text = await res.text();
  let parsed: { status?: boolean; message?: string };
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(text.slice(0, 120) || `Request failed (${res.status}).`);
  }

  if (parsed.status === false || res.status >= 400) {
    throw new Error(parsed.message || "Reset password failed.");
  }

  return parsed.message ?? "Password reset successful.";
}
