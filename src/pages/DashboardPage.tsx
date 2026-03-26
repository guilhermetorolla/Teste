import { useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useCultureStore } from "@/hooks/useCultureStore";
import { Coins, MessageSquare, Users, Heart, TrendingUp, ArrowRight, Download, Send, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { FEEDBACK_TYPES } from "@/data/feedbackTypes";

export default function DashboardPage() {
  const { feedbacks, wallet } = useFeedbackStore();
  const { data: employees = [] } = useEmployees();
  const { data: cultureData } = useCultureStore();

  const totalCoins = feedbacks.reduce((s, f) => s + f.coins, 0);
  const activeEmployees = employees.filter((e) => e.status === "active").length;

  const topValue = useMemo(() => {
    const map: Record<string, { title: string; count: number }> = {};
    feedbacks.forEach((f) => {
      if (f.linkedValueTitle) {
        if (!map[f.linkedValueTitle]) map[f.linkedValueTitle] = { title: f.linkedValueTitle, count: 0 };
        map[f.linkedValueTitle].count++;
      }
    });
    const sorted = Object.values(map).sort((a, b) => b.count - a.count);
    return sorted[0];
  }, [feedbacks]);

  const recentFeedbacks = feedbacks.slice(0, 4);

  const ranking = useMemo(() => {
    const map: Record<string, { name: string; avatar: string; dept: string; coins: number }> = {};
    feedbacks.forEach((fb) => {
      if (!map[fb.toId]) map[fb.toId] = { name: fb.toName, avatar: fb.toAvatar, dept: fb.toDepartment, coins: 0 };
      map[fb.toId].coins += fb.coins;
    });
    return Object.entries(map)
      .sort((a, b) => b[1].coins - a[1].coins)
      .slice(0, 5)
      .map(([id, data], i) => ({ id, ...data, position: i + 1 }));
  }, [feedbacks]);

  const topEmployees = [...employees].sort((a, b) => b.points - a.points).slice(0, 3);

  const exportCSV = () => {
    const rows = [
      ["Nome", "Email", "Departamento", "Pontos", "Status"],
      ...employees.map((e) => [e.name, e.email, e.department, String(e.points), e.status]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reconhece-relatorio-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout>
      <PageHeader title="Dashboard" description="Visão geral do engajamento e reconhecimento" action={
        <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5">
          <Download className="w-3.5 h-3.5" /> Exportar CSV
        </Button>
      } />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard title="Moedas Distribuídas" value={totalCoins} icon={Coins} variant="gold" change={`${feedbacks.length} feedbacks`} changeType="positive" />
        <KpiCard title="Reconhecimentos" value={feedbacks.length} icon={MessageSquare} change="total geral" changeType="neutral" />
        <KpiCard title="Colaboradores Ativos" value={activeEmployees} icon={Users} change={`de ${employees.length} total`} changeType="neutral" />
        <KpiCard title="Valor Mais Praticado" value={topValue?.title ?? "—"} icon={Heart} variant="brand" change={topValue ? `${topValue.count} menções` : ""} changeType="positive" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent feedbacks */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Últimos Reconhecimentos</h2>
            <Link to="/feedbacks" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Ver todos <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {recentFeedbacks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentFeedbacks.map((fb) => {
                const typeInfo = FEEDBACK_TYPES.find((t) => t.value === fb.type);
                return (
                  <div key={fb.id} className="rounded-xl border border-border bg-card overflow-hidden hover:shadow-md transition-all">
                    <div className="bg-gradient-brand p-3 flex items-center gap-3">
                      <img src={fb.toAvatar} alt={fb.toName} className="w-9 h-9 rounded-full border-2 border-primary-foreground/30" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-primary-foreground text-sm truncate">{fb.toName}</p>
                        <p className="text-xs text-primary-foreground/70 truncate">{fb.toDepartment}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-card/20 rounded-full px-2 py-0.5">
                        <Coins className="w-3 h-3 text-accent" />
                        <span className="font-bold text-primary-foreground text-xs">+{fb.coins}</span>
                      </div>
                    </div>
                    <div className="p-3 space-y-1.5">
                      <p className="text-sm font-semibold text-foreground truncate">{fb.title}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{fb.message}</p>
                      <div className="flex items-center justify-between pt-1.5 border-t border-border">
                        <div className="flex items-center gap-1.5">
                          <img src={fb.fromAvatar} alt="" className="w-4 h-4 rounded-full" />
                          <span className="text-[11px] text-muted-foreground">por {fb.fromName}</span>
                        </div>
                        {typeInfo && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                            {typeInfo.icon} {typeInfo.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)}
            </div>
          )}
        </div>

        {/* Ranking sidebar */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Ranking</h2>
            <Link to="/ranking" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Completo <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 space-y-3">
            {ranking.length > 0 ? ranking.map((u) => (
              <div key={u.id} className="flex items-center gap-3">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  u.position === 1 ? "bg-amber-100 text-amber-700" :
                  u.position === 2 ? "bg-slate-100 text-slate-600" :
                  u.position === 3 ? "bg-orange-100 text-orange-700" :
                  "bg-muted text-muted-foreground"
                }`}>{u.position}</span>
                <img src={u.avatar} alt="" className="w-7 h-7 rounded-full" />
                <span className="text-sm text-foreground truncate flex-1">{u.name}</span>
                <span className="text-xs font-semibold flex items-center gap-1">
                  <Coins className="w-3 h-3 text-accent" />{u.coins}
                </span>
              </div>
            )) : <Skeleton className="h-48 rounded-lg" />}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        <Link to="/colaboradores" className="bg-card border border-border rounded-xl p-5 hover:shadow-md hover:border-primary/20 transition-all group">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-light flex items-center justify-center"><Users className="w-5 h-5 text-primary" /></div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Colaboradores em Destaque</h3>
          </div>
          <div className="space-y-2">
            {topEmployees.map((e) => (
              <div key={e.id} className="flex items-center gap-2">
                <img src={e.avatar} alt={e.name} className="w-7 h-7 rounded-full" />
                <span className="text-sm text-foreground truncate flex-1">{e.name}</span>
                <span className="text-xs font-semibold text-accent-foreground flex items-center gap-1"><Coins className="w-3 h-3 text-accent" />{e.points}</span>
              </div>
            ))}
          </div>
        </Link>

        <Link to="/feedbacks" className="bg-gradient-brand rounded-xl p-5 hover:opacity-95 transition-opacity group shadow-brand">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-card/20 flex items-center justify-center"><MessageSquare className="w-5 h-5 text-primary-foreground" /></div>
            <h3 className="font-semibold text-primary-foreground">Novo Reconhecimento</h3>
          </div>
          <p className="text-sm text-primary-foreground/70">Reconheça um colega que fez a diferença. Distribua moedas e valorize a cultura.</p>
          <div className="flex items-center gap-1 mt-4 text-primary-foreground font-medium text-sm">Criar agora <ArrowRight className="w-4 h-4" /></div>
        </Link>

        <Link to="/cultura" className="bg-card border border-border rounded-xl p-5 hover:shadow-md hover:border-primary/20 transition-all group">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg bg-gold-light flex items-center justify-center"><TrendingUp className="w-5 h-5 text-accent" /></div>
            <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Valores Mais Praticados</h3>
          </div>
          <div className="space-y-2">
            {cultureData.values.slice(0, 3).map((v) => (
              <div key={v.id} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{v.icon} {v.title}</span>
              </div>
            ))}
            {cultureData.values.length === 0 && (
              <p className="text-xs text-muted-foreground">Cadastre valores na aba Cultura</p>
            )}
          </div>
        </Link>
      </div>
    </AppLayout>
  );
}
