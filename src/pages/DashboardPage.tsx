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
        action={isLoading ? null : (
          <Button variant="outline" size="sm" onClick={exportCSV} className="gap-1.5 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20">
            <Download className="w-4 h-4" />
            Exportar
          </Button>
        )}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi, i) => {
            const Icon = kpiIcons[i];
            return (
              <div
                key={i}
                className={`${kpi.gradient} ${kpi.shadow} rounded-xl p-6 text-white shadow-lg transition-transform hover:scale-105`}
              >
                <div className="flex items-start justify-between mb-4">
                  <Icon className="w-8 h-8 opacity-80" />
                </div>
                <p className="text-sm font-medium opacity-90 mb-1">{kpi.title}</p>
                <p className="text-3xl font-bold mb-2">{kpi.value}</p>
                <p className="text-xs opacity-75">{kpi.sub}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ranking */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Top Colaboradores
            </h2>
            <Link to="/ranking" className="text-sm text-primary hover:underline flex items-center gap-1">
              Ver mais <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          ) : ranking.length > 0 ? (
            <div className="space-y-3">
              {ranking.map((entry) => (
                <div key={entry.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg hover:bg-muted transition">
                  <div className="flex-shrink-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm">
                    {entry.position}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{entry.name}</p>
                    <p className="text-xs text-muted-foreground">{entry.department}</p>
                  </div>
                  <div className="text-right">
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

        {/* Recent Feedbacks */}
        <div className="bg-white rounded-xl shadow-sm border border-border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-blue-500" />
              Recentes
            </h2>
            <Link to="/feedbacks" className="text-sm text-primary hover:underline flex items-center gap-1">
              Ver mais <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : recentFeedbacks.length > 0 ? (
            <div className="space-y-3">
              {recentFeedbacks.map((fb: any) => (
                <div key={fb.id} className="p-3 bg-muted/50 rounded-lg hover:bg-muted transition">
                  <p className="text-sm font-medium line-clamp-2">{fb.message}</p>
                  <div className="flex items-center justify-between mt-2">
                    <p className="text-xs text-muted-foreground">{fb.senderName}</p>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                      <Coins className="w-3 h-3" />
                      {fb.coins}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">Nenhum feedback ainda</p>
          )}
        </div>
      </div>

      {/* Top Employees */}
      {topEmployees.length > 0 && (
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-border p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-green-500" />
            Destaque da Semana
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topEmployees.slice(0, 3).map((emp: any, i: number) => (
              <div key={emp.id} className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20">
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
