import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import EmployeeProfilePage from "./pages/EmployeeProfilePage";
import DepartmentsPage from "./pages/DepartmentsPage";
import CulturePage from "./pages/CulturePage";
import FeedbacksPage from "./pages/FeedbacksPage";
import CreateFeedbackPage from "./pages/CreateFeedbackPage";
import ApprovalsPage from "./pages/ApprovalsPage";
import RankingPage from "./pages/RankingPage";
import WallPage from "./pages/WallPage";
import CongratulationsPage from "./pages/CongratulationsPage";
import LeaderPanelPage from "./pages/LeaderPanelPage";
import AdminPage from "./pages/AdminPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 min
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* ── Pública ──────────────────────────────────────────────── */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<LoginPage />} />

            {/* ── Qualquer usuário autenticado ──────────────────────────── */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/colaboradores" element={<EmployeesPage />} />
              <Route path="/colaboradores/:id" element={<EmployeeProfilePage />} />
              <Route path="/departamentos" element={<DepartmentsPage />} />
              <Route path="/departamentos/:id" element={<DepartmentsPage />} />
              <Route path="/cultura" element={<CulturePage />} />
              <Route path="/feedbacks" element={<FeedbacksPage />} />
              <Route path="/feedbacks/novo" element={<CreateFeedbackPage />} />
              <Route path="/ranking" element={<RankingPage />} />
              <Route path="/mural" element={<WallPage />} />
              <Route path="/reconhecimento/:id" element={<CongratulationsPage />} />
            </Route>

            {/* ── Líder ou Admin ────────────────────────────────────────── */}
            <Route element={<ProtectedRoute requiredRole={["LEADER", "ADMIN"]} />}>
              <Route path="/aprovacoes" element={<ApprovalsPage />} />
              <Route path="/lider" element={<LeaderPanelPage />} />
            </Route>

            {/* ── Somente Admin ─────────────────────────────────────────── */}
            <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
