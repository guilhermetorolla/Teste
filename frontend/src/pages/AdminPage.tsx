import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { useEmployees, useUpdateEmployeeStatus } from "@/hooks/api/useEmployees";
import { useDepartments } from "@/hooks/api/useDepartments";
import { useCultureValues } from "@/hooks/api/useCultureValues";
import { useFeedbacks } from "@/hooks/api/useFeedbacks";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Users, Building2, Heart, MessageSquare, Settings, Pencil, UserCheck, UserX,
} from "lucide-react";

type Tab = "colaboradores" | "departamentos" | "valores" | "feedbacks" | "config";

const tabs: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: "colaboradores", label: "Colaboradores", icon: Users },
  { key: "departamentos", label: "Departamentos", icon: Building2 },
  { key: "valores", label: "Valores Culturais", icon: Heart },
  { key: "feedbacks", label: "Feedbacks", icon: MessageSquare },
  { key: "config", label: "Configurações", icon: Settings },
];

const statusLabel: Record<string, string> = {
  pending: "Pendente", approved: "Aprovado", rejected: "Rejeitado",
};
const statusClass: Record<string, string> = {
  approved: "bg-emerald-light text-primary",
  pending: "bg-gold-light text-accent-foreground",
  rejected: "bg-destructive/10 text-destructive",
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>("colaboradores");

  const { data: employees = [], isLoading: loadingEmployees } = useEmployees();
  const { data: departments = [], isLoading: loadingDepts } = useDepartments();
  const { data: cultureValues = [], isLoading: loadingValues } = useCultureValues();
  const { data: feedbacks = [], isLoading: loadingFeedbacks } = useFeedbacks();
  const setStatusMutation = useUpdateEmployeeStatus();

  const handleToggleStatus = async (id: string, currentlyActive: boolean) => {
    try {
      await setStatusMutation.mutateAsync({ id, active: !currentlyActive });
      toast.success(currentlyActive ? "Usuário desativado." : "Usuário ativado.");
    } catch {
      toast.error("Erro ao atualizar status do usuário.");
    }
  };

  return (
    <AppLayout>
      <PageHeader title="Administração" description="Gerencie a plataforma de reconhecimento" />

      <div className="flex gap-1 mb-6 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* ── Colaboradores ───────────────────────────────────────────────── */}
      {activeTab === "colaboradores" && (
        loadingEmployees ? <Skeleton className="h-64 rounded-xl" /> : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Colaborador</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Cargo</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Depto</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {employees.map((e) => (
                    <tr key={e.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={e.avatar} alt={e.name} className="w-8 h-8 rounded-full" />
                          <div>
                            <p className="font-medium text-foreground">{e.name}</p>
                            <p className="text-xs text-muted-foreground">{e.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{e.role}</td>
                      <td className="px-4 py-3 text-muted-foreground">{e.department || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          e.status === "active" ? "bg-emerald-light text-primary" : "bg-muted text-muted-foreground"
                        }`}>
                          {e.status === "active" ? "Ativo" : "Inativo"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleToggleStatus(e.id, e.status === "active")}
                          disabled={setStatusMutation.isPending}
                          title={e.status === "active" ? "Desativar" : "Ativar"}
                          className={`p-1.5 rounded transition-colors ${
                            e.status === "active"
                              ? "hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
                              : "hover:bg-emerald-light text-muted-foreground hover:text-primary"
                          }`}
                        >
                          {e.status === "active"
                            ? <UserX className="w-4 h-4" />
                            : <UserCheck className="w-4 h-4" />
                          }
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* ── Departamentos ────────────────────────────────────────────────── */}
      {activeTab === "departamentos" && (
        loadingDepts ? <Skeleton className="h-64 rounded-xl" /> : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Departamento</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Colaboradores</th>
                    <th className="text-right px-4 py-3 font-medium text-muted-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {departments.map((d) => {
                    const count = employees.filter((e) => e.departmentId === d.id).length;
                    return (
                      <tr key={d.id} className="hover:bg-muted/50 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">{d.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{count}</td>
                        <td className="px-4 py-3 text-right">
                          <button className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* ── Valores Culturais ────────────────────────────────────────────── */}
      {activeTab === "valores" && (
        loadingValues ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cultureValues.map((v) => (
              <div key={v.id} className="bg-card border border-border rounded-xl p-5 flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-foreground">{v.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{v.description}</p>
                </div>
                <button className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* ── Feedbacks ────────────────────────────────────────────────────── */}
      {activeTab === "feedbacks" && (
        loadingFeedbacks ? <Skeleton className="h-64 rounded-xl" /> : (
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Para</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">De</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Valor</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Moedas</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Data</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {feedbacks.map((f) => (
                    <tr key={f.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{f.toName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{f.fromName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{f.valueName}</td>
                      <td className="px-4 py-3 font-semibold text-foreground">{f.coins}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusClass[f.status]}`}>
                          {statusLabel[f.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(f.createdAt).toLocaleDateString("pt-BR")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* ── Config ───────────────────────────────────────────────────────── */}
      {activeTab === "config" && (
        <div className="bg-card border border-border rounded-xl p-6 max-w-2xl space-y-6">
          <div>
            <h3 className="font-semibold text-foreground mb-1">Nome da Plataforma</h3>
            <input
              type="text"
              defaultValue="Reconhece"
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Moedas por Feedback (padrão)</h3>
            <input
              type="number"
              defaultValue={10}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-1">Máximo de moedas por feedback</h3>
            <input
              type="number"
              defaultValue={100}
              className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            onClick={() => toast.success("Configurações salvas!")}
            className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            Salvar Configurações
          </button>
        </div>
      )}
    </AppLayout>
  );
}
