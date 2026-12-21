import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { api } from "./api";

const AuthContext = createContext(null);
const KEY = "hb_staff_session";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(load);

  const login = useCallback(async ({ role, pin, name }) => {
    const data = await api("/auth/login", { method: "POST", body: { role, pin, name } });
    localStorage.setItem(KEY, JSON.stringify(data));
    setSession(data);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(KEY);
    setSession(null);
  }, []);

  // Drop an expired/invalid token on load
  useEffect(() => {
    if (!session?.token) return;
    api("/auth/me", { token: session.token }).catch((e) => {
      if (e.status === 401) logout();
    });
  }, [session?.token, logout]);

  const value = useMemo(
    () => ({ token: session?.token || null, user: session?.user || null, login, logout }),
    [session, login, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function homeFor(role) {
  if (role === "chef") return "/kitchen";
  if (role === "admin") return "/manager";
  return "/waiter";
}

export function RequireRole({ roles, children }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/staff" replace state={{ from: loc.pathname }} />;
  if (user.role !== "admin" && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}
