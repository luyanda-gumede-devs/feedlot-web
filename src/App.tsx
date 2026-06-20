import { Navigate, Route, Routes } from "react-router-dom";

import { AppLayout } from "@/components/AppLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AnimalDetailPage } from "@/pages/AnimalDetailPage";
import { AnimalsPage } from "@/pages/AnimalsPage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { OrganizationPage } from "@/pages/OrganizationPage";
import { OverviewPage } from "@/pages/OverviewPage";
import { useAuth } from "@/auth/AuthContext";

export function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
      />

      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="animals" element={<AnimalsPage />} />
        <Route path="animals/:animalId" element={<AnimalDetailPage />} />
        <Route path="organization" element={<OrganizationPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

