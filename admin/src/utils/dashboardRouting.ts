type MaybeUser = Record<string, unknown> | null | undefined;

/** Only the admin dashboard route exists in this app; other roles fall back here. */
export type DashboardRole = "admin";

const DEFAULT_DASHBOARD_PATH = "/dashboard/admin";

const ROLE_DASHBOARD_PATHS: Record<DashboardRole, string> = {
  admin: DEFAULT_DASHBOARD_PATH,
};

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function readRoleFromRecord(record: Record<string, unknown> | null): string | null {
  if (!record) return null;
  const rawRole = record.activeRoleName ?? record.roleName ?? record.role;
  if (typeof rawRole !== "string") return null;
  const normalized = rawRole.trim().toLowerCase();
  return normalized.length ? normalized : null;
}

export function getRoleFromUser(user: MaybeUser): string | null {
  const direct = readRoleFromRecord(asRecord(user));
  if (direct) return direct;

  const nestedData = readRoleFromRecord(asRecord(asRecord(user)?.data));
  if (nestedData) return nestedData;

  return null;
}

export function getRoleFromStorage(): string | null {
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return getRoleFromUser(asRecord(parsed));
  } catch {
    return null;
  }
}

export function getDashboardRouteByRole(role: string | null | undefined): string {
  const normalized = (role ?? "").trim().toLowerCase();
  const path = ROLE_DASHBOARD_PATHS[normalized as DashboardRole];
  return path ?? DEFAULT_DASHBOARD_PATH;
}

export function getDashboardRouteFromUser(user: MaybeUser): string {
  return getDashboardRouteByRole(getRoleFromUser(user));
}

export function getDashboardRouteFromStorage(): string {
  return getDashboardRouteByRole(getRoleFromStorage());
}
