import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white text-sm text-[#757575]">
        Checking authentication…
      </div>
    );
  }

  if (!isAuthenticated) {
    const src = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?src=${src}`} replace />;
  }

  return <>{children}</>;
}
