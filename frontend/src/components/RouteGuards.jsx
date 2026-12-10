import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="page-loader">Checking your account…</div>;
  return user ? <Outlet /> : <Navigate to="/signin" state={{ from: location }} replace />;
}

export function RequireAdmin() {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader">Checking your account…</div>;
  return user?.role === "admin" ? <Outlet /> : <Navigate to={user ? "/" : "/signin"} replace />;
}

export function RequireRole({ role }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loader">Checking your account…</div>;
  return user?.role === role
    ? <Outlet />
    : <Navigate to={user ? (user.role === "admin" ? "/admin" : user.role === "vendor" ? "/vendor" : "/dashboard") : "/signin"} replace />;
}
