import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import type { UserRole } from "@/contexts/AuthContext";

interface ProtectedRouteProps {
  /**
   * Role(s) necessário(s) para acessar a rota.
   * Se omitido, apenas exige autenticação (qualquer role).
   *
   * Exemplos:
   *   requiredRole="ADMIN"              → só admins
   *   requiredRole={["ADMIN", "LEADER"]} → admins e líderes
   */
  requiredRole?: UserRole | UserRole[];

  /**
   * Componente filho opcional.
   * Se não passado, usa <Outlet /> (padrão para rotas aninhadas no React Router).
   */
  children?: React.ReactNode;
}

/**
 * Guarda de rota que verifica autenticação e, opcionalmente, role do usuário.
 *
 * Comportamento:
 *  - Não autenticado → redireciona para /login (preservando a URL de destino)
 *  - Autenticado mas sem a role necessária → redireciona para /dashboard (403 silencioso)
 *  - Autenticado e com role correta → renderiza a rota normalmente
 */
export function ProtectedRoute({ requiredRole, children }: ProtectedRouteProps) {
  const { isAuthenticated, hasRole, isLoading } = useAuth();
  const location = useLocation();

  // Aguarda restauração de sessão (evita flash de redirect no carregamento)
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Não autenticado → vai para login, guarda a URL de origem
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Autenticado mas sem o role exigido → volta ao dashboard
  if (requiredRole && !hasRole(requiredRole)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Tudo certo → renderiza filho ou outlet
  return <>{children ?? <Outlet />}</>;
}
