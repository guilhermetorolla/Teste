import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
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

  // Filters
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const myWallet = useMemo(() => getWalletForUser(user?.id ?? ""), [getWalletForUser, user?.id]);

  // Stats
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

  // Filter logic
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

    // Run moderation (async — ready for AI agent swap)
    const moderationResult = await analyzeContent(fullText);

    // Log moderation entry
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
      toast({
        title: "Conteúdo não aprovado",
        description: msg,
        variant: "destructive",
      });
      return; // Don't publish or credit coins
    }

    // Approved — publish feedback and credit coins
    const newFb = addFeedback({
      fromId: user.id,
      fromName: user.name,
      fromAvatar: fromAvatar,
      fromDepartment: fromDepartment,
      ...data,
    });

    // Notify recipient
    addNotification({
      type: "feedback_received",
      title: `🎉 Novo reconhecimento de ${user.name}!`,
      message: `"${data.title}" — +${data.coins} coins para você!`,
      link: "/feedbacks",
    });

    toast({ title: "Feedback enviado!", description: `+${data.coins} coins para ${data.toName}` });
  }

  const isEmpty = feedbacks.length === 0;

  return (
    <AppLayout>
      <PageHeader
        title="Feedbacks"
        description="Reconheça colegas e distribua coins"
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setWalletOpen(true)} className="gap-2">
              <Wallet className="w-4 h-4" />
              <span className="font-bold">{myWallet.balance}</span> coins
            </Button>
            <Button onClick={() => setNewDialogOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" /> Novo feedback
            </Button>
          </div>
        }
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard title="Feedbacks Enviados" value={feedbacks.length} icon={MessageSquare} change={`${filtered.length} visíveis`} changeType="neutral" />
        <KpiCard title="Coins Distribuídas" value={totalCoins} icon={Coins} variant="gold" change="total geral" changeType="neutral" />
        <KpiCard title="Mais Reconhecido" value={topReceiver?.name ?? "—"} icon={Trophy} variant="brand" change={topReceiver ? `${topReceiver.coins} coins` : ""} changeType="positive" />
        <KpiCard title="Mais Engajado" value={topSender?.name ?? "—"} icon={Send} change={topSender ? `${topSender.count} feedbacks` : ""} changeType="positive" />
      </div>

      {isEmpty ? (
        /* Empty state */
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-4">
            <MessageSquare className="w-8 h-8 text-accent" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-1">Nenhum feedback ainda</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            Comece reconhecendo um colega! Envie coins e fortaleça a cultura de valorização.
          </p>
          <Button onClick={() => setNewDialogOpen(true)} className="gap-2">
            <Send className="w-4 h-4" /> Enviar primeiro feedback
          </Button>
        </div>
      ) : (
        <>
          {/* Tabs & Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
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
            <div className="text-center py-12 text-muted-foreground">
              <Filter className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Nenhum feedback encontrado</p>
              <p className="text-sm mt-1">Tente ajustar os filtros.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filtered.map((fb) => {
                const typeInfo = FEEDBACK_TYPES.find((t) => t.value === fb.type);
                return (
                  <button key={fb.id} onClick={() => setDetailFb(fb)}
                    className="text-left rounded-xl border border-border bg-card overflow-hidden transition-all hover:shadow-md hover:border-primary/20 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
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
                          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-light text-primary">
                            {typeInfo.icon} {typeInfo.label}
                          </span>
                        )}
                        {fb.linkedValueTitle && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">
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

      {/* Dialogs */}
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
