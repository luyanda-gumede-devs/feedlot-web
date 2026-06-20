import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "@/auth/AuthContext";

/** Gate that redirects unauthenticated visitors to the sign-in screen. */
export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

