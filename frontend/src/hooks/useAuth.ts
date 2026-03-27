import { useContext } from "react";
import { AuthContext } from "@/contexts/AuthContext";

/**
 * Hook para acessar o contexto de autenticação.
 *
 * Lança erro se usado fora do AuthProvider — falha rápida e descritiva.
 *
 * Uso:
 *   const { user, login, logout, hasRole, isAuthenticated } = useAuth();
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error(
      "useAuth deve ser usado dentro de <AuthProvider>. " +
        "Verifique se AuthProvider está no main.tsx ou App.tsx."
    );
  }
  return ctx;
}
