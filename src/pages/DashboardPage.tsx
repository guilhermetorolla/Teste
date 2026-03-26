import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { RecognitionCard } from "@/components/shared/RecognitionCard";
import { RankingList } from "@/components/shared/RankingList";
import { useDashboardStats, useRanking, useFeedbacks, useCultureValues } from "@/hooks/api";
import { useEmployees } from "@/hooks/api/useEmployees";
import { Coins, MessageSquare, Users, Heart, TrendingUp, ArrowRight, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
  const { data: stats } = useDashboardStats();
  const { data: feedbacks = [] } = useFeedbacks();
  const { data: ranking = [] } = useRanking();
  const { data: employees = [] } = useEmployees();
  const { data: cultureValues = [] } = useCultureValues();

  const approvedFeedbacks = feedbacks.filter((f) => f.status === "approved").slice(0, 3);
  const topRanking = ranking.slice(0, 5);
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
      <PageHeader title="Dashboard" description="Visão geral do engajamento e reconhecimento">
        <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5">
          <Download className="w-3.5 h-3.5" /> Exportar CSV
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats ? (
          <>
            <KpiCard title="Moedas Distribuídas" value={stats.totalCoins} icon={Coins} variant="gold" change="+12% este mês" changeType="positive" />
            <KpiCard title="Reconhecimentos" value={stats.totalFeedbacks} icon={MessageSquare} change="+8% este mês" changeType="positive" />
            <KpiCard title="Colaboradores Ativos" value={stats.activeEmployees} icon={Users} change="de 12 total" changeType="neutral" />
            <KpiCard title="Valor Mais Recorrente" value={stats.topValue} icon={Heart} variant="brand" change="145 menções" changeType="positive" />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Últimos Reconhecimentos</h2>
            <Link to="/mural" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Ver todos <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {approvedFeedbacks.length > 0
              ? approvedFeedbacks.map((f) => <RecognitionCard key={f.id} feedback={f} />)
              : Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-xl" />)
            }
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Ranking</h2>
            <Link to="/ranking" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Completo <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          <div className="bg-card border border-border rounded-xl p-4">
            {topRanking.length > 0 ? <RankingList entries={topRanking} /> : <Skeleton className="h-48 rounded-lg" />}
          </div>
        </div>
      </div>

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

        <Link to="/feedbacks/novo" className="bg-gradient-brand rounded-xl p-5 hover:opacity-95 transition-opacity group shadow-brand">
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
            {cultureValues.slice(0, 3).map((v: any) => (
              <div key={v.id} className="flex items-center justify-between">
                <span className="text-sm text-foreground">{v.name}</span>
                <span className="text-xs font-medium text-muted-foreground">{v.usageCount} menções</span>
              </div>
            ))}
          </div>
        </Link>
      </div>
    </AppLayout>
  );
}
