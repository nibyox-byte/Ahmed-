import { useState, useCallback } from "react";
import type { User } from "@workspace/api-client-react";

export type UserRole = "super_admin" | "admin" | "staff" | "artisan" | "customer";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  isStaff: boolean;
  isArtisan: boolean;
  role: UserRole | null;
}

function canAccessAdmin(role: UserRole | null): boolean {
  return role === "super_admin" || role === "admin" || role === "staff" || role === "artisan";
}

export function getLoginRedirect(role: UserRole): string {
  switch (role) {
    case "super_admin":
    case "admin":
    case "staff":
      return "/admin";
    case "artisan":
      return "/admin";
    case "customer":
    default:
      return "/";
  }
}

export function useAuth() {
  const [authState, setAuthState] = useState<AuthState>(() => {
    const storedToken = localStorage.getItem("gg_token");
    const storedUser = localStorage.getItem("gg_user");
    let user: User | null = null;
    try {
      if (storedUser) user = JSON.parse(storedUser);
    } catch {
      localStorage.removeItem("gg_user");
    }
    const role = (user?.role as UserRole) ?? null;
    return {
      user,
      token: storedToken,
      isLoggedIn: !!storedToken && !!user,
      isAdmin: canAccessAdmin(role),
      isSuperAdmin: role === "super_admin",
      isStaff: role === "staff",
      isArtisan: role === "artisan",
      role,
    };
  });

  const login = useCallback((token: string, user: User) => {
    localStorage.setItem("gg_token", token);
    localStorage.setItem("gg_user", JSON.stringify(user));
    const role = user.role as UserRole;
    setAuthState({
      user,
      token,
      isLoggedIn: true,
      isAdmin: canAccessAdmin(role),
      isSuperAdmin: role === "super_admin",
      isStaff: role === "staff",
      isArtisan: role === "artisan",
      role,
    });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("gg_token");
    localStorage.removeItem("gg_user");
    setAuthState({
      user: null,
      token: null,
      isLoggedIn: false,
      isAdmin: false,
      isSuperAdmin: false,
      isStaff: false,
      isArtisan: false,
      role: null,
    });
  }, []);

  const canAccess = useCallback((allowedRoles: UserRole[]) => {
    return !!authState.role && allowedRoles.includes(authState.role);
  }, [authState.role]);

  return {
    ...authState,
    login,
    logout,
    canAccess,
  };
}
