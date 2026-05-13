import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { isAdminUser } from "@/services/authService";

interface ProtectedRouteProps {
  children: ReactNode;
  /** When true, only users with `activeRoleName` / `roleName` === `admin` may access. */
  requireAdmin?: boolean;
}

export default function ProtectedRoute({
  children,
  requireAdmin = false,
}: ProtectedRouteProps) {
  const token = localStorage.getItem("authToken");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdminUser()) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
}
