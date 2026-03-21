import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

import DashboardPage from "./pages/DashboardPage";
import EmployeesPage from "./pages/EmployeesPage";
import DepartmentsPage from "./pages/DepartmentsPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import PublicFormPage from "./pages/PublicFormPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/colaboradores" element={<EmployeesPage />} />
              <Route path="/colaboradores/:id" element={<PlaceholderPage title="Perfil" description="Perfil do colaborador" />} />
              <Route path="/departamentos" element={<PlaceholderPage title="Departamentos" description="Gerenciamento de departamentos" />} />
              <Route path="/cultura" element={<PlaceholderPage title="Cultura" description="Valores da empresa" />} />
              <Route path="/feedbacks" element={<PlaceholderPage title="Feedbacks" description="Histórico de reconhecimentos" />} />
              <Route path="/feedbacks/novo" element={<PlaceholderPage title="Novo Feedback" description="Criar reconhecimento" />} />
              <Route path="/aprovacoes" element={<PlaceholderPage title="Aprovações" description="Feedbacks pendentes" />} />
              <Route path="/ranking" element={<PlaceholderPage title="Ranking" description="Ranking de colaboradores" />} />
              <Route path="/mural" element={<PlaceholderPage title="Mural" description="Mural de reconhecimentos" />} />
              <Route path="/lider" element={<PlaceholderPage title="Painel do Líder" description="Gestão da equipe" />} />
              <Route path="/admin" element={<PlaceholderPage title="Administração" description="Configurações do sistema" />} />
            </Route>

            {/* Rota pública — sem autenticação */}
            <Route path="/formulario/:token" element={<PublicFormPage />} />

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
