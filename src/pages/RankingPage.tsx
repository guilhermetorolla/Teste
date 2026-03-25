import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { EditPrizeDialog } from "@/components/ranking/EditPrizeDialog";
import { RankingUserDialog } from "@/components/ranking/RankingUserDialog";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { usePrizeStore } from "@/hooks/usePrizeStore";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useAuth } from "@/hooks/useAuth";
import type { Prize } from "@/data/prizeTypes";
import {
  Trophy, Coins, Users, Gift, Search, Crown, Medal, Award,
  Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Send, Star,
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
  const { feedbacks, wallet, getWalletForUser } = useFeedbackStore();
  const { data: employees = [] } = useEmployees();
  const { prizes, addPrize, editPrize, removePrize, toggleStatus } = usePrizeStore();

  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [tab, setTab] = useState<"ranking" | "prizes">("ranking");

  // Prize dialog
  const [prizeDialogOpen, setPrizeDialogOpen] = useState(false);
  const [editingPrize, setEditingPrize] = useState<Prize | null>(null);

  // User detail dialog
  const [selectedUser, setSelectedUser] = useState<RankedUser | null>(null);

  // Build ranking from feedbacks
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

    // Merge with employees for full data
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

  // Filters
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

  const top3 = ranking.slice(0, 3);
  const totalCoins = ranking.reduce((s, u) => s + u.coins, 0);
  const topUser = ranking[0];
  const activePrizes = prizes.filter((p) => p.status === "active");
  const myCoins = user ? (getWalletForUser(user.id).balance) : 0;

  // Top sender
  const topSender = useMemo(() => {
    const map: Record<string, { name: string; count: number }> = {};
    feedbacks.forEach((f) => {
      if (!map[f.fromId]) map[f.fromId] = { name: f.fromName, count: 0 };
      map[f.fromId].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count)[0];
  }, [feedbacks]);

  // Top department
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

  const medalColors = [
    "from-amber-400 to-yellow-500",
    "from-slate-300 to-slate-400",
    "from-orange-400 to-amber-600",
  ];

  function getEligibility(requiredCoins: number) {
    if (myCoins >= requiredCoins) return "eligible";
    return "not_reached";
  }

  return (
    <AppLayout>
      <PageHeader
        title="Ranking"
        description="Gamificação, reconhecimento e premiações"
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <KpiCard title="Coins Distribuídas" value={totalCoins} icon={Coins} variant="gold" change="total geral" changeType="neutral" />
        <KpiCard title="Maior Saldo" value={topUser?.name ?? "—"} icon={Crown} variant="brand" change={topUser ? `${topUser.coins} coins` : ""} changeType="positive" />
        <KpiCard title="Participantes" value={ranking.filter((u) => u.coins > 0).length} icon={Users} change="com coins" changeType="neutral" />
        <KpiCard title="Prêmios Ativos" value={activePrizes.length} icon={Gift} change="cadastrados" changeType="neutral" />
        <KpiCard title="Mais Engajado" value={topSender?.name ?? "—"} icon={Send} change={topSender ? `${topSender.count} envios` : ""} changeType="positive" />
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
            <Trophy className="w-8 h-8 text-accent" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Ranking ainda vazio</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            Envie o primeiro feedback com coins para começar o ranking de reconhecimento.
          </p>
        </div>
      ) : (
        <>
          {/* Top 3 Podium */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {[1, 0, 2].map((idx) => {
              const u = top3[idx];
              if (!u) return <div key={idx} />;
              const isFirst = idx === 0;
              return (
                <button
                  key={u.id}
                  onClick={() => setSelectedUser(u)}
                  className={`relative rounded-2xl border bg-card p-6 text-center transition-all hover:shadow-lg active:scale-[0.98] ${
                    isFirst ? "sm:order-first border-primary/30 shadow-brand sm:-mt-4" : "border-border"
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${medalColors[u.position - 1]} flex items-center justify-center mx-auto mb-3 shadow-md`}>
                    {u.position === 1 ? <Crown className="w-6 h-6 text-white" /> : u.position === 2 ? <Medal className="w-6 h-6 text-white" /> : <Award className="w-6 h-6 text-white" />}
                  </div>
                  <img src={u.avatar} alt="" className="w-16 h-16 rounded-full mx-auto border-3 border-card shadow-md mb-3" />
                  <p className="font-bold text-foreground text-sm">{u.name}</p>
                  <p className="text-xs text-muted-foreground mb-2">{u.department}</p>
                  <div className="flex items-center justify-center gap-1.5">
                    <Coins className="w-4 h-4 text-accent" />
                    <span className="text-lg font-bold text-foreground">{u.coins}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{u.feedbackCount} feedbacks</p>
                  <span className="absolute top-3 right-3 text-xs font-bold text-muted-foreground">{u.position}º</span>
                </button>
              );
            })}
          </div>

          {/* Tabs */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="flex bg-secondary rounded-lg p-1 gap-0.5">
              <button onClick={() => setTab("ranking")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all active:scale-[0.97] ${tab === "ranking" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                🏆 Ranking
              </button>
              <button onClick={() => setTab("prizes")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all active:scale-[0.97] ${tab === "prizes" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                🎁 Prêmios ({activePrizes.length})
              </button>
            </div>
            <div className="flex-1" />
            {tab === "ranking" && (
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 w-44" />
                </div>
                <Select value={deptFilter} onValueChange={setDeptFilter}>
                  <SelectTrigger className="w-40"><SelectValue placeholder="Departamento" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Select value={periodFilter} onValueChange={setPeriodFilter}>
                  <SelectTrigger className="w-36"><SelectValue placeholder="Período" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Geral</SelectItem>
                    <SelectItem value="week">Semanal</SelectItem>
                    <SelectItem value="month">Mensal</SelectItem>
                    <SelectItem value="year">Anual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {tab === "prizes" && (
              <Button onClick={() => { setEditingPrize(null); setPrizeDialogOpen(true); }} className="gap-2">
                <Plus className="w-4 h-4" /> Novo prêmio
              </Button>
            )}
          </div>

          {/* Tab content */}
          {tab === "ranking" ? (
            <div className="space-y-1.5">
              {/* Header */}
              <div className="hidden lg:grid grid-cols-[48px_1fr_140px_100px_100px] gap-3 px-4 py-2 text-xs font-medium uppercase tracking-wider text-muted-foreground border-b border-border">
                <span>#</span>
                <span>Colaborador</span>
                <span>Departamento</span>
                <span className="text-right">Coins</span>
                <span className="text-right">Feedbacks</span>
              </div>
              {filteredRanking.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="font-medium">Nenhum colaborador encontrado</p>
                </div>
              ) : (
                filteredRanking.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className="w-full text-left rounded-xl border border-border bg-card px-4 py-3 transition-all hover:shadow-md hover:border-primary/20 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-center gap-3">
                      {/* Position */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                        u.position === 1 ? "bg-amber-100 text-amber-700" :
                        u.position === 2 ? "bg-slate-100 text-slate-600" :
                        u.position === 3 ? "bg-orange-100 text-orange-700" :
                        "bg-muted text-muted-foreground"
                      }`}>
                        {u.position}
                      </div>
                      {/* Avatar & Name */}
                      <img src={u.avatar} alt="" className="w-9 h-9 rounded-full shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground truncate">{u.name}</p>
                        <p className="text-xs text-muted-foreground lg:hidden">{u.department}</p>
                      </div>
                      {/* Dept (desktop) */}
                      <span className="hidden lg:block text-sm text-muted-foreground w-[140px] truncate">{u.department}</span>
                      {/* Coins */}
                      <div className="flex items-center gap-1 w-[100px] justify-end">
                        <Coins className="w-3.5 h-3.5 text-accent" />
                        <span className="text-sm font-bold text-foreground">{u.coins}</span>
                      </div>
                      {/* Feedbacks */}
                      <span className="hidden lg:block text-sm text-muted-foreground w-[100px] text-right">{u.feedbackCount}</span>
                    </div>
                  </button>
                ))
              )}

              {/* Top dept highlight */}
              {topDept && (
                <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4 flex items-center gap-3">
                  <Star className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Departamento destaque: {topDept[0]}</p>
                    <p className="text-xs text-muted-foreground">{topDept[1]} coins acumuladas pela equipe</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Prizes tab */
            <div>
              {prizes.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                    <Gift className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">Nenhum prêmio cadastrado</h3>
                  <p className="text-sm text-muted-foreground mb-4 max-w-sm">
                    Cadastre prêmios vinculados a faixas de coins para engajar os colaboradores.
                  </p>
                  <Button onClick={() => { setEditingPrize(null); setPrizeDialogOpen(true); }} className="gap-2">
                    <Plus className="w-4 h-4" /> Cadastrar primeiro prêmio
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {prizes.sort((a, b) => a.requiredCoins - b.requiredCoins).map((p) => {
                    const elig = getEligibility(p.requiredCoins);
                    return (
                      <div key={p.id} className={`rounded-xl border bg-card overflow-hidden transition-all hover:shadow-md ${
                        p.status === "inactive" ? "opacity-60" : ""
                      }`}>
                        {/* Image or icon header */}
                        <div className="h-28 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <Gift className="w-10 h-10 text-primary/40" />
                          )}
                        </div>
                        <div className="p-4 space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="text-sm font-bold text-foreground">{p.name}</h4>
                            <Badge variant={p.status === "active" ? "default" : "secondary"} className="text-[10px] shrink-0">
                              {p.status === "active" ? "Ativo" : "Inativo"}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">{p.description}</p>
                          <div className="flex items-center gap-1.5">
                            <Coins className="w-4 h-4 text-accent" />
                            <span className="text-sm font-bold text-foreground">{p.requiredCoins} coins</span>
                          </div>
                          <Badge variant="outline" className="text-[10px]">{p.category}</Badge>
                          {/* Eligibility */}
                          {p.status === "active" && (
                            <div className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                              elig === "eligible"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
                                : "bg-muted text-muted-foreground"
                            }`}>
                              {elig === "eligible"
                                ? "✅ Você pode resgatar!"
                                : `Faltam ${p.requiredCoins - myCoins} coins`}
                            </div>
                          )}
                          {/* Admin actions */}
                          <div className="flex gap-1.5 pt-2 border-t border-border">
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1"
                              onClick={() => { setEditingPrize(p); setPrizeDialogOpen(true); }}>
                              <Pencil className="w-3 h-3" /> Editar
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1"
                              onClick={() => toggleStatus(p.id)}>
                              {p.status === "active" ? <ToggleLeft className="w-3 h-3" /> : <ToggleRight className="w-3 h-3" />}
                              {p.status === "active" ? "Inativar" : "Ativar"}
                            </Button>
                            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1 text-destructive hover:text-destructive"
                              onClick={() => removePrize(p.id)}>
                              <Trash2 className="w-3 h-3" /> Excluir
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Dialogs */}
      <EditPrizeDialog
        open={prizeDialogOpen}
        onClose={() => { setPrizeDialogOpen(false); setEditingPrize(null); }}
        initial={editingPrize}
        onSave={(data) => {
          if (editingPrize) {
            editPrize(editingPrize.id, data);
          } else {
            addPrize(data);
          }
        }}
      />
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
