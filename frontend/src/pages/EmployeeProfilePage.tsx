import { useParams, Link } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { useEmployee } from "@/hooks/api/useEmployees";
import { useFeedbacks } from "@/hooks/api/useFeedbacks";
import { useCultureValues } from "@/hooks/api/useCultureValues";
import { FeedbackCard } from "@/components/shared/FeedbackCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Coins, ArrowLeft, MessageSquare, Trophy, TrendingUp } from "lucide-react";

export default function EmployeeProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { data: employee, isLoading: loadingEmployee } = useEmployee(id);
  const { data: feedbacks = [] } = useFeedbacks();
  const { data: cultureValues = [] } = useCultureValues();

  const received = feedbacks.filter((f) => f.toId === id && f.status === "approved");

  // Valor cultural mais recebido
  const valueCounts: Record<string, number> = {};
  received.forEach((f) => { valueCounts[f.valueId] = (valueCounts[f.valueId] ?? 0) + 1; });
  const topValueId = Object.entries(valueCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
  const topValue = cultureValues.find((v) => v.id === topValueId);

  if (loadingEmployee) {
    return (
      <AppLayout>
        <Skeleton className="h-48 rounded-2xl mb-6" />
        <Skeleton className="h-64 rounded-xl" />
      </AppLayout>
    );
  }

  if (!employee) {
    return (
      <AppLayout>
        <p className="text-muted-foreground text-center py-12">Colaborador não encontrado.</p>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Link to="/colaboradores" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar
      </Link>

      {/* Header */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-6 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <img src={employee.avatar} alt={employee.name} className="w-24 h-24 rounded-full border-4 border-border bg-muted" />
        <div className="text-center sm:text-left flex-1">
          <h1 className="text-2xl font-bold text-foreground">{employee.name}</h1>
          <p className="text-muted-foreground">{employee.role}</p>
          <div className="flex items-center gap-4 mt-3 justify-center sm:justify-start flex-wrap">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${employee.status === "active" ? "bg-emerald-light text-primary" : "bg-muted text-muted-foreground"}`}>
              {employee.status === "active" ? "Ativo" : "Inativo"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 bg-gold-light rounded-xl px-5 py-3">
          <Coins className="w-5 h-5 text-accent" />
          <span className="font-bold text-xl text-accent-foreground">{employee.points}</span>
          <span className="text-sm text-muted-foreground">pontos</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <MessageSquare className="w-6 h-6 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{received.length}</p>
          <p className="text-sm text-muted-foreground">Reconhecimentos recebidos</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <Coins className="w-6 h-6 text-accent mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{received.reduce((s, f) => s + f.coins, 0)}</p>
          <p className="text-sm text-muted-foreground">Moedas recebidas</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 text-center">
          <TrendingUp className="w-6 h-6 text-primary mx-auto mb-2" />
          <p className="text-lg font-bold text-foreground">{topValue?.name ?? "—"}</p>
          <p className="text-sm text-muted-foreground">Valor mais reconhecido</p>
        </div>
      </div>

      {/* Feedbacks recebidos */}
      <h2 className="text-lg font-semibold text-foreground mb-4">Reconhecimentos Recebidos</h2>
      {received.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground bg-muted/30 rounded-xl">
          <Trophy className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>Nenhum reconhecimento recebido ainda.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {received.map((f) => <FeedbackCard key={f.id} feedback={f} />)}
        </div>
      )}
    </AppLayout>
  );
}
