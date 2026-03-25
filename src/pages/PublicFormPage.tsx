import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { validateToken, consumeToken } from "@/lib/formTokens";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type FormState = "loading" | "valid" | "expired" | "submitted";

const departments = [
  { id: "1", name: "Tecnologia" },
  { id: "2", name: "Marketing" },
  { id: "3", name: "RH" },
  { id: "4", name: "Financeiro" },
  { id: "5", name: "Operações" },
];

export default function PublicFormPage() {
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();
  const [formState, setFormState] = useState<FormState>("loading");
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("");

  useEffect(() => {
    if (!token) {
      setFormState("expired");
      return;
    }
    const valid = validateToken(token);
    setFormState(valid ? "valid" : "expired");
    if (valid?.employeeName) setName(valid.employeeName);
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (!name.trim() || !email.trim() || !role.trim() || !department) {
      toast({ title: "Preencha todos os campos obrigatórios", variant: "destructive" });
      return;
    }

    setSubmitting(true);

    // Simula envio (em produção seria uma chamada API)
    await new Promise((r) => setTimeout(r, 1200));

    const consumed = consumeToken(token);
    if (!consumed) {
      setFormState("expired");
      setSubmitting(false);
      return;
    }

    setFormState("submitted");
    setSubmitting(false);
  };

  if (formState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (formState === "expired") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-10 pb-10 space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <XCircle className="w-8 h-8 text-destructive" />
            </div>
            <h2 className="text-xl font-semibold">Link expirado</h2>
            <p className="text-muted-foreground text-sm">
              Este formulário já foi preenchido ou o link não é mais válido.
              <br />Entre em contato com o RH para solicitar um novo link.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (formState === "submitted") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-10 pb-10 space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-semibold">Cadastro enviado!</h2>
            <p className="text-muted-foreground text-sm">
              Seus dados foram recebidos com sucesso.
              <br />Obrigado por completar seu cadastro.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">R</span>
            </div>
            <span className="font-semibold text-lg">Reconhece</span>
          </div>
          <CardTitle className="text-xl">Complete seu cadastro</CardTitle>
          <CardDescription>
            Preencha suas informações para finalizar o cadastro na plataforma.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome completo *</Label>
              <Input
                id="name"
                placeholder="Seu nome completo"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail corporativo *</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="(11) 99999-9999"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Cargo *</Label>
              <Input
                id="role"
                placeholder="Ex: Analista de Marketing"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Departamento *</Label>
              <Select value={department} onValueChange={setDepartment} required>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o departamento" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Enviando...</>
              ) : (
                <><Send className="w-4 h-4 mr-2" />Enviar cadastro</>
              )}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              Este link é de uso único e expira após o envio.
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
