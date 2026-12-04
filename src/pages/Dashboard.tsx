import { Navigate } from "react-router-dom";
import { useAppState } from "@/contexts/AppStateContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { NutritionistDashboard } from "@/components/dashboard/NutritionistDashboard";
import { PatientDashboard } from "@/components/dashboard/PatientDashboard";
import { SuperAdminDashboard } from "@/components/dashboard/SuperAdminDashboard";
import { Loader2 } from "lucide-react";

export default function Dashboard() {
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

  return (
    <DashboardLayout>
      {role === "super_admin" ? (
        <SuperAdminDashboard />
      ) : role === "paciente" ? (
        <PatientDashboard />
      ) : (
        <NutritionistDashboard />
      )}
    </DashboardLayout>
  );
}
