import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import logoWhite from "@/assets/logo-white.png";
import logoIbunet from "@/assets/logo-ibunet.png";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Se já autenticado, vai direto pro dashboard
  if (isAuthenticated) {
    const from = (location.state as { from?: Location })?.from?.pathname ?? "/dashboard";
    navigate(from, { replace: true });
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validação básica de campos
    if (!email.trim()) {
      setError("Informe seu e-mail.");
      return;
    }
    if (!password) {
      setError("Informe sua senha.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      // Redireciona para a página de origem (se veio de redirect) ou dashboard
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? "/dashboard";
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao fazer login. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Painel esquerdo ─────────────────────────────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-brand relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 opacity-10">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full border border-primary-foreground/20"
              style={{
                width: `${200 + i * 120}px`,
                height: `${200 + i * 120}px`,
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
        </div>
        <div className="relative z-10 text-center max-w-md py-[180px]">
          <img
            src={logoIbunet}
            alt="IbiúNET"
            className="w-72 mb-8 my-[30px] object-contain pr-[13px] mx-[90px] py-[77px] px-0"
          />
          <h1 className="text-4xl font-bold text-primary-foreground mb-4">Reconhece</h1>
          <p className="text-primary-foreground/80 text-lg leading-relaxed">
            Valorize quem faz a diferença. Reconheça seus colegas e fortaleça a cultura da nossa empresa.
          </p>
          <div className="mt-10 grid grid-cols-3 gap-4 text-primary-foreground/60">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-foreground">12k+</p>
              <p className="text-xs">Moedas distribuídas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-foreground">347</p>
              <p className="text-xs">Reconhecimentos</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-primary-foreground">85%</p>
              <p className="text-xs">Engajamento</p>
            </div>
          </div>

          {/* Dica de credenciais mock — remover em produção */}
          <div className="mt-8 p-4 rounded-xl bg-primary-foreground/10 text-left text-xs text-primary-foreground/70 space-y-1">
            <p className="font-semibold text-primary-foreground/90 mb-2">Credenciais de teste:</p>
            <p>Admin: admin@empresa.com / admin123</p>
            <p>Líder: lider@empresa.com / lider123</p>
            <p>Colaborador: ana.costa@empresa.com / senha123</p>
          </div>
        </div>
      </div>

      {/* ── Painel direito ───────────────────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 bg-background">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-10 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-gold flex items-center justify-center">
              <img src={logoWhite} alt="Logo" className="w-7 h-7 object-contain" />
            </div>
            <span className="text-xl font-bold text-foreground">Reconhece</span>
          </div>

          <h2 className="text-2xl font-bold text-foreground mb-1">Bem-vindo de volta</h2>
          <p className="text-muted-foreground mb-8">
            Entre com suas credenciais para acessar a plataforma.
          </p>

          <form onSubmit={handleLogin} className="space-y-5" noValidate>
            {/* Mensagem de erro global */}
            {error && (
              <div className="px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                E-mail
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@empresa.com"
                autoComplete="email"
                disabled={isSubmitting}
                className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">
                Senha
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isSubmitting}
                  className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring text-sm pr-10 disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-muted-foreground">
                <input type="checkbox" className="rounded border-input" /> Lembrar-me
              </label>
              <a href="#" className="text-sm font-medium text-primary hover:underline">
                Esqueci a senha
              </a>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-gradient-brand text-primary-foreground shadow-brand hover:opacity-90 h-11 gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Entrando...
                </>
              ) : (
                "Entrar"
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
