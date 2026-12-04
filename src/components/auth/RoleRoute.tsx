import { Navigate, Outlet } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { Loader2 } from "lucide-react";
import type { AppRole } from "@/types/nutriflow";

interface RoleRouteProps {
  allowedRoles: AppRole[];
  redirectPath?: string;
  children?: React.ReactNode;
}

export function RoleRoute({ allowedRoles, redirectPath = "/dashboard", children }: RoleRouteProps) {
  const { user, role, loading, isDemoMode } = useAppState();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user && !isDemoMode) {
    return <Navigate to="/auth" replace />;
  }

  if (!role || !allowedRoles.includes(role)) {
    return <Navigate to={redirectPath} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
