import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useDepartments } from "@/hooks/api/useDepartments";
import { useCultureValues } from "@/hooks/api/useCultureValues";
import { useCreateFeedback } from "@/hooks/api/useFeedbacks";
import { useAuth } from "@/hooks/useAuth";
import { Send, Coins, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function CreateFeedbackPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: employees = [] } = useEmployees();
  const { data: departments = [] } = useDepartments();
  const { data: cultureValues = [] } = useCultureValues();
  const createFeedback = useCreateFeedback();

  const [employeeId, setEmployeeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [valueId, setValueId] = useState("");
  const [message, setMessage] = useState("");
  const [coins, setCoins] = useState(10);
  const [error, setError] = useState<string | null>(null);

  // Exclui o próprio usuário da lista (sem auto-reconhecimento)
  const eligibleEmployees = employees.filter((e) => e.id !== user?.id && e.status === "active");
  const selectedEmployee = employees.find((e) => e.id === employeeId);
  const selectedValue = cultureValues.find((v) => v.id === valueId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!employeeId) { setError("Selecione um colaborador."); return; }
    if (!valueId) { setError("Selecione um valor cultural."); return; }
    if (message.trim().length < 20) { setError("A mensagem deve ter pelo menos 20 caracteres."); return; }

    try {
      await createFeedback.mutateAsync({
        toId: employeeId,
        departmentId: departmentId || undefined,
        valueId,
        valueName: selectedValue?.name ?? "",
        message: message.trim(),
        coins,
      });
      toast.success("Reconhecimento enviado! Aguardando aprovação.");
      navigate("/feedbacks");
    } catch {
      toast.error("Erro ao enviar reconhecimento. Tente novamente.");
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Novo Reconhecimento" description="Reconheça um colega que fez a diferença" />

      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="bg-card border border-border rounded-2xl p-6 md:p-8 space-y-6">

          {error && (
            <div className="px-4 py-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
              {error}
            </div>
          )}

          {selectedEmployee && (
            <div className="flex items-center gap-4 p-4 bg-emerald-light rounded-xl">
              <img src={selectedEmployee.avatar} alt={selectedEmployee.name} className="w-14 h-14 rounded-full" />
              <div>
                <p className="font-semibold text-foreground">{selectedEmployee.name}</p>
                <p className="text-sm text-muted-foreground">
                  {selectedEmployee.role} • {selectedEmployee.department}
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Colaborador *</label>
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Selecione um colaborador</option>
              {eligibleEmployees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} — {e.department}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Departamento</label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Selecione o departamento</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Valor Cultural *</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {cultureValues.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setValueId(v.id)}
                  className={`p-3 rounded-xl border text-left transition-all text-sm ${
                    valueId === v.id
                      ? "border-primary bg-emerald-light font-semibold text-primary"
                      : "border-border bg-background text-foreground hover:border-primary/30"
                  }`}
                >
                  {v.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Mensagem de reconhecimento *
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={4}
              placeholder="Descreva o que essa pessoa fez de especial... (mín. 20 caracteres)"
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">
              {message.length} caracteres
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Moedas *</label>
            <div className="flex items-center gap-4">
              <input
                type="range" min={5} max={100} step={5} value={coins}
                onChange={(e) => setCoins(Number(e.target.value))}
                className="flex-1 accent-primary"
              />
              <div className="flex items-center gap-1.5 bg-gold-light rounded-lg px-4 py-2 min-w-[80px] justify-center">
                <Coins className="w-4 h-4 text-accent" />
                <span className="font-bold text-accent-foreground">{coins}</span>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={createFeedback.isPending}
            className="w-full bg-gradient-brand text-primary-foreground shadow-brand hover:opacity-90 h-12 text-base gap-2"
          >
            {createFeedback.isPending ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Enviando...</>
            ) : (
              <><Send className="w-5 h-5" /> Enviar Reconhecimento</>
            )}
          </Button>
        </form>
      </div>
    </AppLayout>
  );
}
