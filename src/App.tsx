import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { useWhiteLabelAPI } from "@/hooks/api/useWhiteLabelAPI";

import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import EmployeeProfilePage from "./pages/EmployeeProfilePage";
import DepartmentsPage from "./pages/DepartmentsPage";
import CulturePage from "./pages/CulturePage";
import FeedbacksPage from "./pages/FeedbacksPage";
import ApprovalsPage from "./pages/ApprovalsPage";
import RankingPage from "./pages/RankingPage";
import MuralPage from "./pages/MuralPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import LeaderPanelPage from "./pages/LeaderPanelPage";
import PublicFormPage from "./pages/PublicFormPage";
import AdminPageV2 from "./pages/AdminPageV2";
import LoginPage from "./pages/LoginPage";
import PrizeStorePage from "./pages/PrizeStorePage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const WhiteLabelInitializer = ({ children }: { children: React.ReactNode }) => {
  const { config } = useWhiteLabelAPI();
  
  useEffect(() => {
    // White label is applied in the hook
  }, [config]);
  
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <AuthProvider>
          <WhiteLabelInitializer>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/colaboradores" element={<EmployeesPage />} />
              <Route path="/colaboradores/:id" element={<EmployeeProfilePage />} />
              <Route path="/departamentos" element={<DepartmentsPage />} />
              <Route path="/cultura" element={<CulturePage />} />
              <Route path="/feedbacks" element={<FeedbacksPage />} />
              <Route path="/feedbacks/novo" element={<FeedbacksPage />} />
              <Route path="/aprovacoes" element={<ApprovalsPage />} />
              <Route path="/ranking" element={<RankingPage />} />
              <Route path="/mural" element={<MuralPage />} />
              <Route path="/loja" element={<PrizeStorePage />} />
              <Route path="/lider" element={<LeaderPanelPage />} />
              <Route path="/admin" element={<AdminPageV2 />} />
            </Route>

            {/* Rota pública — sem autenticação */}
            <Route path="/formulario/:token" element={<PublicFormPage />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          </WhiteLabelInitializer>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
