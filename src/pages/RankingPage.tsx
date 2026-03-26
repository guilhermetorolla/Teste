import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RankingUserDialog } from "@/components/ranking/RankingUserDialog";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useAuth } from "@/hooks/useAuth";
import { useRankingTracker } from "@/hooks/useRankingTracker";
import {
  Trophy, Coins, Users, Search, Crown, Medal, Award,
  Send, Star, TrendingUp, Flame, Sparkles, ArrowUp,
} from "lucide-react";

interface RankedUser {
  id: string;
  name: string;
  avatar: string;
  department: string;
  coins: number;
  feedbackCount: number;
  position: number;
}

export default function RankingPage() {
  const { user } = useAuth();
  const { feedbacks, wallet } = useFeedbackStore();
  const { data: employees = [] } = useEmployees();

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState<RankedUser | null>(null);

  const ranking = useMemo(() => {
    const now = new Date();
    let filteredFeedbacks = feedbacks;
    if (periodFilter === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredFeedbacks = feedbacks.filter((f) => new Date(f.createdAt) >= weekAgo);
    } else if (periodFilter === "month") {
      const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
      filteredFeedbacks = feedbacks.filter((f) => new Date(f.createdAt) >= monthAgo);
    } else if (periodFilter === "year") {
      const yearStart = new Date(now.getFullYear(), 0, 1);
      filteredFeedbacks = feedbacks.filter((f) => new Date(f.createdAt) >= yearStart);
    }

    const map: Record<string, { coins: number; count: number }> = {};
    filteredFeedbacks.forEach((fb) => {
      if (!map[fb.toId]) map[fb.toId] = { coins: 0, count: 0 };
      map[fb.toId].coins += fb.coins;
      map[fb.toId].count++;
    });

    const allUsers = new Set([...Object.keys(map), ...employees.map((e) => e.id)]);
    const ranked: RankedUser[] = Array.from(allUsers).map((id) => {
      const emp = employees.find((e) => e.id === id);
      const fb = feedbacks.find((f) => f.toId === id);
      return {
        id,
        name: emp?.name ?? fb?.toName ?? "Desconhecido",
        avatar: emp?.avatar ?? fb?.toAvatar ?? `https://api.dicebear.com/8.x/avataaars/svg?seed=${id}`,
        department: emp?.department ?? fb?.toDepartment ?? "—",
        coins: map[id]?.coins ?? 0,
        feedbackCount: map[id]?.count ?? 0,
        position: 0,
      };
    });
    ranked.sort((a, b) => b.coins - a.coins || b.feedbackCount - a.feedbackCount);
    ranked.forEach((u, i) => { u.position = i + 1; });
    return ranked;
  }, [feedbacks, employees, periodFilter]);

  const filteredRanking = useMemo(() => {
    let list = ranking;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((u) => u.name.toLowerCase().includes(q));
    }
    if (deptFilter && deptFilter !== "all") {
      list = list.filter((u) => u.department === deptFilter);
    }
    return list;
  }, [ranking, search, deptFilter]);

  const departments = useMemo(() => {
    const set = new Set(ranking.map((u) => u.department));
    return Array.from(set).filter((d) => d !== "—").sort();
  }, [ranking]);

  // Track ranking changes and notify
  useRankingTracker(ranking);

  const top3 = ranking.slice(0, 3);
  const totalCoins = ranking.reduce((s, u) => s + u.coins, 0);

  const topSender = useMemo(() => {
    const map: Record<string, { name: string; count: number }> = {};
    feedbacks.forEach((f) => {
      if (!map[f.fromId]) map[f.fromId] = { name: f.fromName, count: 0 };
      map[f.fromId].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count)[0];
  }, [feedbacks]);

  const topDept = useMemo(() => {
    const map: Record<string, number> = {};
    ranking.forEach((u) => {
      if (u.department !== "—") {
        map[u.department] = (map[u.department] ?? 0) + u.coins;
      }
    });
    const sorted = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return sorted[0];
  }, [ranking]);

  const isEmpty = feedbacks.length === 0;
  const podiumOrder = [1, 0, 2];

  return (
    <AppLayout>
      <PageHeader
        title="Ranking"
        description="Gamificação e reconhecimento dos colaboradores"
      />

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/5 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Coins className="w-5 h-5 text-accent" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Coins</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{totalCoins.toLocaleString("pt-BR")}</p>
          <p className="text-xs text-muted-foreground mt-1">distribuídas no total</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Participantes</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{ranking.filter((u) => u.coins > 0).length}</p>
          <p className="text-xs text-muted-foreground mt-1">com coins recebidas</p>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Send className="w-5 h-5 text-emerald-500" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Mais engajado</span>
          </div>
          <p className="text-lg font-bold text-foreground truncate">{topSender?.name ?? "—"}</p>
          {topSender && (
            <div className="flex items-center gap-1 mt-1">
              <Flame className="w-3 h-3 text-emerald-500" />
              <p className="text-xs text-emerald-500 font-medium">{topSender.count} envios</p>
            </div>
          )}
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 hover:shadow-lg transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -translate-y-8 translate-x-8" />
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Feedbacks</span>
          </div>
          <p className="text-3xl font-bold text-foreground">{feedbacks.length}</p>
          <p className="text-xs text-muted-foreground mt-1">enviados na plataforma</p>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-6 shadow-lg">
            <Trophy className="w-10 h-10 text-accent" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">Ranking ainda vazio</h3>
          <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
            Envie o primeiro feedback com coins para começar o ranking de reconhecimento.
          </p>
          <div className="flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-muted/50 text-xs text-muted-foreground">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            Os primeiros feedbacks criarão o ranking automaticamente
          </div>
        </div>
      ) : (
        <>
          {/* Podium */}
          <div className="flex items-end justify-center gap-4 mb-10 px-4">
            {podiumOrder.map((idx) => {
              const u = top3[idx];
              if (!u) return <div key={idx} className="w-1/3 max-w-[220px]" />;
              const isFirst = idx === 0;
              const heights = ["h-44", "h-36", "h-32"];
              const avatarSizes = ["w-20 h-20", "w-16 h-16", "w-14 h-14"];
              const medalBg = [
                "from-amber-400 to-yellow-500 shadow-amber-400/30",
                "from-slate-300 to-slate-400 shadow-slate-300/30",
                "from-orange-400 to-amber-600 shadow-orange-400/30",
              ];
              const MedalIcon = [Crown, Medal, Award][u.position - 1];

              return (
                <button
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className="w-1/3 max-w-[220px] flex flex-col items-center group"
                >
                  <div className="relative mb-3">
                    <div className={`absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-br ${medalBg[u.position - 1]} flex items-center justify-center shadow-lg z-10`}>
                      <MedalIcon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className={`${avatarSizes[u.position - 1]} rounded-2xl object-cover border-2 border-card shadow-xl group-hover:scale-105 transition-transform`}
                    />
                  </div>
                  <p className={`font-bold text-foreground text-center truncate w-full ${isFirst ? "text-sm" : "text-xs"}`}>{u.name}</p>
                  <p className="text-[11px] text-muted-foreground truncate w-full text-center">{u.department}</p>
                  <div className={`w-full ${heights[u.position - 1]} mt-3 rounded-t-2xl flex flex-col items-center justify-start pt-4 transition-all group-hover:shadow-lg ${
                    isFirst
                      ? "bg-gradient-to-b from-primary/20 to-primary/5 border border-primary/20"
                      : "bg-gradient-to-b from-muted to-muted/50 border border-border"
                  }`}>
                    <span className={`text-2xl font-black ${isFirst ? "text-primary" : "text-muted-foreground"}`}>{u.position}º</span>
                    <div className="flex items-center gap-1 mt-2">
                      <Coins className="w-4 h-4 text-accent" />
                      <span className="text-sm font-bold text-foreground">{u.coins}</span>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">{u.feedbackCount} feedbacks</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
            <h3 className="text-sm font-semibold text-foreground">Classificação geral</h3>
            <div className="flex gap-2 ml-auto w-full sm:w-auto">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 h-10 w-full sm:w-48" />
              </div>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="h-10 w-36"><SelectValue placeholder="Depto" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="h-10 w-32"><SelectValue placeholder="Período" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Geral</SelectItem>
                  <SelectItem value="week">Semanal</SelectItem>
                  <SelectItem value="month">Mensal</SelectItem>
                  <SelectItem value="year">Anual</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Ranking List */}
          <div className="space-y-2">
            {filteredRanking.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Search className="w-10 h-10 text-muted-foreground/30 mb-4" />
                <p className="font-semibold text-foreground">Nenhum colaborador encontrado</p>
                <p className="text-sm text-muted-foreground mt-1">Ajuste os filtros ou a busca.</p>
              </div>
            ) : (
              filteredRanking.map((u) => {
                const isTop3 = u.position <= 3;
                const posColors = [
                  "bg-gradient-to-br from-amber-400 to-yellow-500 text-white",
                  "bg-gradient-to-br from-slate-300 to-slate-400 text-white",
                  "bg-gradient-to-br from-orange-400 to-amber-600 text-white",
                ];

                return (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className={`w-full text-left rounded-2xl border bg-card px-5 py-4 transition-all hover:shadow-lg active:scale-[0.995] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group ${
                      isTop3 ? "border-primary/10 hover:border-primary/30" : "border-border hover:border-primary/20"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shrink-0 ${
                        isTop3 ? posColors[u.position - 1] : "bg-muted text-muted-foreground"
                      }`}>
                        {u.position}
                      </div>
                      <img src={u.avatar} alt="" className="w-10 h-10 rounded-xl object-cover shrink-0 group-hover:scale-105 transition-transform" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-foreground truncate">{u.name}</p>
                          {isTop3 && <Sparkles className="w-3.5 h-3.5 text-accent shrink-0" />}
                        </div>
                        <p className="text-xs text-muted-foreground truncate">{u.department}</p>
                      </div>
                      <div className="hidden sm:flex flex-col items-end">
                        <span className="text-xs text-muted-foreground">{u.feedbackCount} feedbacks</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-accent/10 px-3 py-1.5 rounded-xl">
                        <Coins className="w-4 h-4 text-accent" />
                        <span className="text-sm font-bold text-foreground">{u.coins}</span>
                      </div>
                      <ArrowUp className="w-4 h-4 text-muted-foreground/30 group-hover:text-primary transition-colors shrink-0 rotate-45" />
                    </div>
                  </button>
                );
              })
            )}

            {topDept && (
              <div className="mt-8 rounded-2xl border border-primary/10 bg-gradient-to-r from-primary/5 to-transparent p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Star className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">🏆 Departamento destaque: {topDept[0]}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{topDept[1]} coins acumuladas pela equipe</p>
                </div>
                <div className="ml-auto flex items-center gap-1 text-primary">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-xs font-semibold">Líder</span>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <RankingUserDialog
        open={!!selectedUser}
        onOpenChange={(v) => { if (!v) setSelectedUser(null); }}
        user={selectedUser}
        walletEntries={selectedUser ? wallet.filter((w) => w.userId === selectedUser.id) : []}
        recentFeedbacks={selectedUser ? feedbacks.filter((f) => f.toId === selectedUser.id).slice(0, 5) : []}
      />
    </AppLayout>
  );
}
