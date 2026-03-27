import { useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { useDashboardAPI } from "@/hooks/api/useDashboardAPI";
import { Coins, MessageSquare, Users, Heart, TrendingUp, ArrowRight, Download, Send, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { FEEDBACK_TYPES } from "@/data/feedbackTypes";
import { LayoutDashboard } from "lucide-react";

export default function DashboardPage() {
  const { kpis, ranking, recentFeedbacks, topEmployees, isLoading, exportDashboardCSV } = useDashboardAPI();

  const exportCSV = () => {
    exportDashboardCSV();
  };

  const kpiIcons = [Coins, MessageSquare, Users, Heart];

  return (
    <AppLayout>
      <GradientHeader
        title="Dashboard"
        description="Visão geral do engajamento e reconhecimento"
        icon={LayoutDashboard}
        action={
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20">
            <Download className="w-3.5 h-3.5" /> Exportar CSV
          </Button>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {isLoading ? (
          <>
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </>
        ) : (
          kpis.map((kpi, i) => {
            const Icon = kpiIcons[i];
            return (
              <div
                key={kpi.title}
                className={`${kpi.gradient} ${kpi.shadow} rounded-xl p-5 text-primary-foreground animate-scale-in relative overflow-hidden group`}
                style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
              >
                <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-primary-foreground/5 rounded-full group-hover:scale-150 transition-transform duration-500" />
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-80">{kpi.title}</p>
                    <div className="w-9 h-9 rounded-lg bg-primary-foreground/15 flex items-center justify-center backdrop-blur-sm">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-extrabold tracking-tight">{kpi.value}</p>
                  <p className="text-xs opacity-70 mt-1">{kpi.sub}</p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent feedbacks */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Últimos Reconhecimentos</h2>
            <Link to="/feedbacks" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Ver todos <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {isLoading ? (
            <>
              {[...Array(2)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </>
          ) : recentFeedbacks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentFeedbacks.map((fb: any, i: number) => {
                const typeInfo = FEEDBACK_TYPES.find((t) => t.value === fb.type);
                return (
                  <div key={fb.id} className="rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:border-accent/30 transition-all animate-fade-in" style={{ animationDelay: `${300 + i * 80}ms`, animationFillMode: "backwards" }}>
                    <div className="bg-gradient-brand p-3 flex items-center gap-3">
                      <img src={fb.receiverAvatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${fb.receiverName}`} alt={fb.receiverName} className="w-9 h-9 rounded-full border-2 border-primary-foreground/30" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-primary-foreground text-sm truncate">{fb.receiverName}</p>
                        <p className="text-xs text-primary-foreground/70 truncate">{fb.receiverName}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-card/20 rounded-full px-2 py-0.5">
                        <Coins className="w-3 h-3 text-accent" />
                        <span className="font-bold text-primary-foreground text-xs">+{fb.coins}</span>
                      </div>
                    </div>
                    <div className="p-3 space-y-1.5">
                      <p className="text-sm font-semibold text-foreground truncate">{fb.cultureValueTitle}</p>
                      <p className="text-xs text-muted-foreground line-clamp-2">{fb.message}</p>
                      <div className="flex items-center justify-between pt-1.5 border-t border-border">
                        <div className="flex items-center gap-1.5">
                          <img src={fb.senderAvatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${fb.senderName}`} alt="" className="w-4 h-4 rounded-full" />
                          <span className="text-[11px] text-muted-foreground">por {fb.senderName}</span>
                        </div>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                          {fb.status}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Nenhum feedback ainda</p>
          )}
        </div>

        {/* Ranking */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Top Colaboradores
            </h2>
            <Link to="/ranking" className="text-sm text-primary font-medium hover:underline flex items-center gap-1">Ver todos <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {isLoading ? (
            <>
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </>
          ) : ranking.length > 0 ? (
            <div className="space-y-2">
              {ranking.map((entry: any) => (
                <div key={entry.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition">
                  <div className="flex-shrink-0 w-7 h-7 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-xs">
                    {entry.position}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">{entry.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{entry.department}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-sm">{entry.coins}</p>
                    <p className="text-xs text-muted-foreground">moedas</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Nenhum reconhecimento ainda</p>
          )}
        </div>
      </div>

      {/* Top Employees */}
      {topEmployees.length > 0 && (
        <div className="mt-8 space-y-4">
          <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
            <Send className="w-5 h-5 text-blue-500" />
            Destaque da Semana
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topEmployees.slice(0, 3).map((emp: any, i: number) => (
              <div key={emp.id} className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20 animate-fade-in" style={{ animationDelay: `${600 + i * 80}ms`, animationFillMode: "backwards" }}>
                <div className="flex items-center gap-3 mb-3">
                  <img
                    src={emp.avatarUrl || `https://api.dicebear.com/8.x/avataaars/svg?seed=${emp.name}`}
                    alt={emp.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-sm">{emp.name}</p>
                    <p className="text-xs text-muted-foreground">{emp.department}</p>
                  </div>
                </div>
                <p className="text-2xl font-bold text-primary">{emp.points}</p>
                <p className="text-xs text-muted-foreground">pontos</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
