import api from "@/api/axios";
import { ENDPOINTS } from "@/constants/api";

const AUTH_TOKEN_KEY = "authToken";
const AUTH_USER_KEY = "authUser";
const AUTH_PERMISSIONS_KEY = "authPermissions";

export const loginUser = async (email: string, password: string) => {
  const response = await api.post(ENDPOINTS.auth.login, {
    email,
    password,
  });

  return response.data;
};

export const forgotPassword = async (email: string) => {
  const response = await api.post(ENDPOINTS.auth.forgotPassword, {
    email,
  });

  return response.data;
};

export const resetPassword = async (token: string, password: string) => {
  const response = await api.post(ENDPOINTS.auth.resetPassword, {
    token,
    password,
  });

  return response.data;
};

export interface UpdateProfilePayload {
  name: string;
  email: string;
  password?: string;
  profileImage?: File | null;
}

export const updateProfile = async (payload: UpdateProfilePayload) => {
  const formData = new FormData();
  formData.append("name", payload.name);
  formData.append("email", payload.email);

  if (payload.password) {
    formData.append("password", payload.password);
  }

  if (payload.profileImage) {
    formData.append("profileImage", payload.profileImage);
  }

  const response = await api.patch(ENDPOINTS.auth.me, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data;
};

/**
 * Calls the logout API to invalidate the session on the server.
 * Uses the current auth token from localStorage (attached by axios interceptor).
 */
export const logoutUser = async (): Promise<void> => {
  await api.post(ENDPOINTS.auth.logout);
};

/**
 * Clears all auth data from localStorage. Call this after logout API (or on 401)
 * so the app treats the user as logged out.
 */
export function clearAuth(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
  localStorage.removeItem(AUTH_PERMISSIONS_KEY);
}

/** Returns whether the user has an auth token (is considered logged in). */
export function isAuthenticated(): boolean {
  return Boolean(localStorage.getItem(AUTH_TOKEN_KEY));
}

/** Not used for UI gating; kept for compatibility. Always empty. */
export function getAuthPermissions(): string[] {
  return [];
}

/** Admin panel access is role-based only; admins may use all actions. */
export function isAdminUser(): boolean {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as {
      activeRoleName?: string;
      roleName?: string;
    };
    const role = parsed?.activeRoleName ?? parsed?.roleName;
    return String(role).toLowerCase() === "admin";
  } catch {
    return false;
  }
}

export function hasPermission(_permission: string): boolean {
  return isAdminUser();
}

/** Row from `GET /auth/users` (admin). */
export interface AuthUserListItem {
  _id: string;
  name: string;
  email: string;
  profileImage?: string | null;
  activeRoleName?: string;
  isActive?: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface ListAuthUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: "admin" | "customer";
  /** When true, only active accounts (matches broadcast recipient filter). */
  isActive?: boolean;
}

export interface ListAuthUsersResult {
  users: AuthUserListItem[];
  pagination: {
    totalRecords: number;
    currentPage: number;
    totalPages: number;
    pageSize: number;
  };
}

export async function listAuthUsers(
  params: ListAuthUsersParams = {},
): Promise<ListAuthUsersResult> {
  const { page = 1, limit = 20, search, role, isActive } = params;
  const response = await api.get(ENDPOINTS.auth.users, {
    params: {
      page,
      limit,
      ...(search?.trim() ? { search: search.trim() } : {}),
      ...(role ? { role } : {}),
      ...(typeof isActive === "boolean" ? { isActive: String(isActive) } : {}),
    },
  });

  const body = response.data as {
    data?: {
      users?: AuthUserListItem[];
      pagination?: ListAuthUsersResult["pagination"];
    };
    users?: AuthUserListItem[];
    pagination?: ListAuthUsersResult["pagination"];
  };

  const payload = body.data ?? body;
  const users = Array.isArray(payload.users) ? payload.users : [];
  const p = payload.pagination ?? {
    totalRecords: users.length,
    currentPage: page,
    totalPages: 1,
    pageSize: limit,
  };

  return {
    users,
    pagination: {
      totalRecords: Number(p.totalRecords ?? 0),
      currentPage: Number(p.currentPage ?? page),
      totalPages: Math.max(1, Number(p.totalPages ?? 1)),
      pageSize: Number(p.pageSize ?? limit),
    },
  };
}

/** Admin: `DELETE /auth/users/:id` */
export const deleteUser = async (id: string) => {
  const response = await api.delete(`${ENDPOINTS.auth.users}/${encodeURIComponent(id)}`);
  return response.data;
};

export interface AdminUpdateUserPayload {
  name?: string;
  email?: string;
  role?: "admin" | "customer";
  isActive?: boolean;
  password?: string;
}

export const updateUserByAdmin = async (id: string, payload: AdminUpdateUserPayload) => {
  const response = await api.patch(`${ENDPOINTS.auth.users}/${encodeURIComponent(id)}`, payload);
  return response.data;
};
