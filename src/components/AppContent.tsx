// src/components/AppContent.tsx
import { lazy, Suspense } from "react";
import { useAuth } from "../contexts/AuthContext";
import Login from "./auth/Login";
import AppSkeleton from "./layout/AppSkeleton";

const AdminDashboard = lazy(() => import("./admin/Dashboard"));

const AppContent = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen bg-vgsgray/10" />;
  }

  return user ? (
    <Suspense fallback={<AppSkeleton />}>
      <AdminDashboard />
    </Suspense>
  ) : (
    <Login />
  );
};

export default AppContent;
