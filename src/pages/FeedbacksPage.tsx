import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NewFeedbackDialog } from "@/components/feedbacks/NewFeedbackDialog";
import { FeedbackDetailDialog } from "@/components/feedbacks/FeedbackDetailDialog";
import { WalletDialog } from "@/components/feedbacks/WalletDialog";
import { useFeedbackStore } from "@/hooks/useFeedbackStore";
import { useModerationStore } from "@/hooks/useModerationStore";
import { useNotificationStore } from "@/hooks/useNotificationStore";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useAuth } from "@/hooks/useAuth";
import { FEEDBACK_TYPES, type FeedbackEntry, type FeedbackType } from "@/data/feedbackTypes";
import { analyzeContent, getModerationMessage } from "@/lib/moderationEngine";
import {
  Coins, MessageSquare, Send, Trophy, Users, Search, Filter,
  Wallet, ArrowRight, Eye, EyeOff, Plus, Heart,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function FeedbacksPage() {
  const { user } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { feedbacks, addFeedback, getWalletForUser } = useFeedbackStore();
  const { addEntry: addModerationEntry } = useModerationStore();
  const { addNotification } = useNotificationStore();
  const { toast } = useToast();

  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [detailFb, setDetailFb] = useState<FeedbackEntry | null>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "received" | "sent">("all");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const myWallet = useMemo(() => getWalletForUser(user?.id ?? ""), [getWalletForUser, user?.id]);

  const totalCoins = feedbacks.reduce((s, f) => s + f.coins, 0);
  const topReceiver = useMemo(() => {
    const map: Record<string, { name: string; coins: number }> = {};
    feedbacks.forEach((f) => {
      if (!map[f.toId]) map[f.toId] = { name: f.toName, coins: 0 };
      map[f.toId].coins += f.coins;
    });
    return Object.values(map).sort((a, b) => b.coins - a.coins)[0];
  }, [feedbacks]);
  const topSender = useMemo(() => {
    const map: Record<string, { name: string; count: number }> = {};
    feedbacks.forEach((f) => {
      if (!map[f.fromId]) map[f.fromId] = { name: f.fromName, count: 0 };
      map[f.fromId].count++;
    });
    return Object.values(map).sort((a, b) => b.count - a.count)[0];
  }, [feedbacks]);

  const filtered = useMemo(() => {
    let list = feedbacks;
    if (tab === "received") list = list.filter((f) => f.toId === user?.id);
    if (tab === "sent") list = list.filter((f) => f.fromId === user?.id);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((f) =>
        f.fromName.toLowerCase().includes(q) ||
        f.toName.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        f.message.toLowerCase().includes(q)
      );
    }
    if (typeFilter) list = list.filter((f) => f.type === typeFilter);
    if (deptFilter) list = list.filter((f) => f.toDepartment === deptFilter || f.fromDepartment === deptFilter);
    return list;
  }, [feedbacks, tab, search, typeFilter, deptFilter, user?.id]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    feedbacks.forEach((f) => { set.add(f.toDepartment); set.add(f.fromDepartment); });
    return Array.from(set).sort();
  }, [feedbacks]);

  async function handleSubmit(data: Parameters<typeof addFeedback>[0] extends infer T ? Omit<T, "fromId" | "fromName" | "fromAvatar" | "fromDepartment"> : never) {
    if (!user) return;
    const fromEmployee = employees.find((e) => e.id === user.id);
    const fromAvatar = user.avatarUrl || `https://api.dicebear.com/8.x/avataaars/svg?seed=${user.name}`;
    const fromDepartment = fromEmployee?.department ?? "Geral";
    const fullText = `${data.title} ${data.message}`;

    const moderationResult = await analyzeContent(fullText);

    addModerationEntry({
      contentType: "feedback",
      contentId: `pending-${Date.now()}`,
      authorId: user.id,
      authorName: user.name,
      authorAvatar: fromAvatar,
      recipientId: data.toId,
      recipientName: data.toName,
      fullContent: data.message,
      result: moderationResult,
    });

    if (moderationResult.status === "blocked" || moderationResult.status === "review") {
      const msg = getModerationMessage(moderationResult.status);
      toast({ title: "Conteúdo não aprovado", description: msg, variant: "destructive" });
      return;
    }

    const newFb = addFeedback({
      fromId: user.id,
      fromName: user.name,
      fromAvatar: fromAvatar,
      fromDepartment: fromDepartment,
      ...data,
    });

    addNotification({
      type: "feedback_received",
      title: `🎉 Novo reconhecimento de ${user.name}!`,
      message: `"${data.title}" — +${data.coins} coins para você!`,
      link: "/feedbacks",
    });

    toast({ title: "Feedback enviado!", description: `+${data.coins} coins para ${data.toName}` });
  }

  const isEmpty = feedbacks.length === 0;

  const kpis = [
    { title: "Feedbacks Enviados", value: feedbacks.length, gradient: "bg-gradient-celebration", shadow: "shadow-brand", sub: `${filtered.length} visíveis` },
    { title: "Coins Distribuídas", value: totalCoins.toLocaleString("pt-BR"), gradient: "bg-gradient-gold", shadow: "shadow-gold", sub: "total geral" },
    { title: "Mais Reconhecido", value: topReceiver?.name ?? "—", gradient: "bg-gradient-brand", shadow: "shadow-brand", sub: topReceiver ? `${topReceiver.coins} coins` : "" },
    { title: "Mais Engajado", value: topSender?.name ?? "—", gradient: "bg-gradient-brand", shadow: "shadow-brand", sub: topSender ? `${topSender.count} feedbacks` : "" },
  ];
  const kpiIcons = [MessageSquare, Coins, Trophy, Send];

  return (
    <AppLayout>
      <GradientHeader
        title="Feedbacks"
        description="Reconheça colegas e distribua coins"
        icon={MessageSquare}
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setWalletOpen(true)} className="gap-2 bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/20">
              <Wallet className="w-4 h-4" />
              <span className="font-bold">{myWallet.balance}</span> coins
            </Button>
            <Button onClick={() => setNewDialogOpen(true)} className="gap-2 bg-primary-foreground/15 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/25">
              <Plus className="w-4 h-4" /> Novo feedback
            </Button>
          </div>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {kpis.map((kpi, i) => {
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
                <p className="text-2xl font-extrabold tracking-tight truncate">{kpi.value}</p>
                <p className="text-xs opacity-70 mt-1">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
          <div className="w-16 h-16 rounded-2xl bg-gradient-brand flex items-center justify-center mb-4 shadow-brand">
            <MessageSquare className="w-8 h-8 text-primary-foreground" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Nenhum feedback ainda</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            Comece reconhecendo um colega! Envie coins e fortaleça a cultura de valorização.
          </p>
          <Button onClick={() => setNewDialogOpen(true)} className="gap-2 bg-gradient-brand shadow-brand hover:opacity-90">
            <Send className="w-4 h-4" /> Enviar primeiro feedback
          </Button>
        </div>
      ) : (
        <>
          {/* Tabs & Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4 animate-fade-in" style={{ animationDelay: "200ms", animationFillMode: "backwards" }}>
            <div className="flex bg-secondary rounded-lg p-1 gap-0.5">
              {([
                { key: "all", label: "Todos", count: feedbacks.length },
                { key: "received", label: "Recebidos", count: feedbacks.filter((f) => f.toId === user?.id).length },
                { key: "sent", label: "Enviados", count: feedbacks.filter((f) => f.fromId === user?.id).length },
              ] as const).map((t) => (
                <button key={t.key} onClick={() => setTab(t.key)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all active:scale-[0.97] ${tab === t.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}>
                  {t.label} <span className="text-xs opacity-60">({t.count})</span>
                </button>
              ))}
            </div>
            <div className="flex-1" />
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar..." className="pl-9 w-48" />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40"><SelectValue placeholder="Tipo" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  {FEEDBACK_TYPES.map((t) => (
                    <SelectItem key={t.value} value={t.value}>{t.icon} {t.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger className="w-44"><SelectValue placeholder="Departamento" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os depts.</SelectItem>
                  {departments.map((d) => (<SelectItem key={d} value={d}>{d}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* List */}
          {filtered.length === 0 ? (
            <div className="text-center py-16 animate-fade-in">
              <div className="w-16 h-16 rounded-2xl bg-gradient-brand mx-auto mb-4 flex items-center justify-center shadow-brand">
                <Filter className="w-8 h-8 text-primary-foreground" />
              </div>
              <p className="font-medium text-foreground mb-1">Nenhum feedback encontrado</p>
              <p className="text-sm text-muted-foreground">Tente ajustar os filtros.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((fb, i) => {
                const typeInfo = FEEDBACK_TYPES.find((t) => t.value === fb.type);
                return (
                  <button key={fb.id} onClick={() => setDetailFb(fb)}
                    className="text-left rounded-xl border border-border bg-card overflow-hidden transition-all hover:shadow-lg hover:border-accent/30 hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring animate-fade-in"
                    style={{ animationDelay: `${300 + i * 50}ms`, animationFillMode: "backwards" }}>
                    <div className="bg-gradient-brand p-4 flex items-center gap-3">
                      <img src={fb.toAvatar} alt={fb.toName} className="w-11 h-11 rounded-full border-2 border-primary-foreground/30" />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-primary-foreground text-sm truncate">{fb.toName}</p>
                        <p className="text-xs text-primary-foreground/70 truncate">{fb.toDepartment}</p>
                      </div>
                      <div className="flex items-center gap-1 bg-card/20 rounded-full px-2.5 py-1 shrink-0">
                        <Coins className="w-3.5 h-3.5 text-accent" />
                        <span className="font-bold text-primary-foreground text-sm">+{fb.coins}</span>
                      </div>
                    </div>
                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {typeInfo && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                            {typeInfo.icon} {typeInfo.label}
                          </span>
                        )}
                        {fb.linkedValueTitle && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-accent/10 text-accent-foreground">
                            <Heart className="w-3 h-3" /> {fb.linkedValueTitle}
                          </span>
                        )}
                        <span className="flex items-center gap-0.5 text-xs text-muted-foreground ml-auto">
                          {fb.visibility === "public" ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-foreground truncate">{fb.title}</p>
                      <p className="text-sm text-foreground/70 line-clamp-2 leading-relaxed">{fb.message}</p>
                      <div className="pt-2 border-t border-border flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <img src={fb.fromAvatar} alt={fb.fromName} className="w-5 h-5 rounded-full" />
                          <span className="text-xs text-muted-foreground">por {fb.fromName}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(fb.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </>
      )}

      <NewFeedbackDialog
        open={newDialogOpen} onOpenChange={setNewDialogOpen}
        employees={employees} currentUserId={user?.id ?? ""}
        onSubmit={handleSubmit}
      />
      <FeedbackDetailDialog open={!!detailFb} onOpenChange={(v) => { if (!v) setDetailFb(null); }} feedback={detailFb} />
      <WalletDialog open={walletOpen} onOpenChange={setWalletOpen} {...myWallet} />
    </AppLayout>
  );
}
