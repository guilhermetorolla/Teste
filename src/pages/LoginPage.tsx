import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useBranding } from "@/hooks/useBrandingStore";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Heart, Eye, EyeOff, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const branding = useBranding();
  const { toast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);

  const from = (location.state as any)?.from?.pathname || "/dashboard";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotMode) {
      toast({ title: "Email enviado", description: "Verifique sua caixa de entrada para redefinir a senha." });
      setForgotMode(false);
      return;
    }
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err: any) {
      toast({ title: "Erro ao fazer login", description: err?.message || "Verifique suas credenciais.", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left: cover image or branded panel */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative items-center justify-center overflow-hidden"
        style={{ background: branding.loginCoverUrl ? undefined : branding.colorPrimary }}
      >
        {branding.loginCoverUrl ? (
          <img src={branding.loginCoverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />
        ) : null}
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${branding.colorPrimary}ee, ${branding.colorAccent}aa)` }} />
        <div className="relative z-10 text-center px-12 max-w-lg">
          {branding.logoUrl ? (
            <img src={branding.logoUrl} alt="" className="h-16 mx-auto mb-8 object-contain" />
          ) : branding.logoIconUrl ? (
            <img src={branding.logoIconUrl} alt="" className="h-16 mx-auto mb-8 object-contain" />
          ) : (
            <div className="w-20 h-20 rounded-2xl mx-auto mb-8 flex items-center justify-center" style={{ background: "rgba(255,255,255,0.15)" }}>
              <Heart className="w-10 h-10 text-white" />
            </div>
          )}
          <h1 className="text-4xl font-bold text-white mb-3">{branding.platformName || "Reconhece"}</h1>
          <p className="text-lg text-white/70">{branding.slogan || "Plataforma de Cultura e Reconhecimento"}</p>
          <div className="mt-12 grid grid-cols-3 gap-4">
            {[
              { value: "500+", label: "Reconhecimentos" },
              { value: "42", label: "Colaboradores" },
              { value: "98%", label: "Engajamento" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-white/50">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex-1 flex items-center justify-center p-6" style={{ background: branding.colorBackground }}>
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="lg:hidden text-center">
            {branding.logoUrl ? (
              <img src={branding.logoUrl} alt="" className="h-10 mx-auto mb-4 object-contain" />
            ) : (
              <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center" style={{ background: branding.colorPrimary }}>
                <Heart className="w-6 h-6 text-white" />
              </div>
            )}
          </div>

          <div>
            <h2 className="text-2xl font-bold" style={{ color: branding.colorTextPrimary }}>
              {forgotMode ? "Recuperar senha" : "Entrar"}
            </h2>
            <p className="text-sm mt-1" style={{ color: branding.colorTextPrimary, opacity: 0.5 }}>
              {forgotMode
                ? "Informe seu email para receber o link de recuperação"
                : `Acesse sua conta na ${branding.platformName || "plataforma"}`}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-sm" style={{ color: branding.colorTextPrimary }}>Email</Label>
              <Input
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>

            {!forgotMode && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-sm" style={{ color: branding.colorTextPrimary }}>Senha</Label>
                  <button
                    type="button"
                    onClick={() => setForgotMode(true)}
                    className="text-xs font-medium hover:underline"
                    style={{ color: branding.colorAccent }}
                  >
                    Esqueceu a senha?
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-11 text-sm font-semibold"
              disabled={isLoading}
              style={{ background: branding.colorButton, color: branding.colorButtonText }}
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              {forgotMode ? "Enviar link de recuperação" : "Entrar"}
            </Button>
          </form>

          {forgotMode && (
            <button
              onClick={() => setForgotMode(false)}
              className="text-sm font-medium hover:underline w-full text-center"
              style={{ color: branding.colorAccent }}
            >
              ← Voltar para o login
            </button>
          )}

          <p className="text-center text-xs" style={{ color: branding.colorTextPrimary, opacity: 0.3 }}>
            © {new Date().getFullYear()} {branding.platformName || "Reconhece"}. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </div>
  );
}
