import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NewFeedbackDialog } from "@/components/feedbacks/NewFeedbackDialog";
import { FeedbackDetailDialog } from "@/components/feedbacks/FeedbackDetailDialog";
import { WalletDialog } from "@/components/feedbacks/WalletDialog";
import { useFeedbacksAPI } from "@/hooks/api/useFeedbacksAPI";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useAuth } from "@/contexts/AuthContext";
import { FEEDBACK_TYPES, type FeedbackType } from "@/data/feedbackTypes";
import { Coins, MessageSquare, Send, Trophy, Users, Search, Filter, Wallet, ArrowRight, Eye, EyeOff, Plus, Heart } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function FeedbacksPage() {
  const { user } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { feedbacks, loadingFeedbacks, createFeedback, isCreatingFeedback, getTotalCoinsDistributed, getTopReceiver } = useFeedbacksAPI();
  const { toast } = useToast();

  const [newDialogOpen, setNewDialogOpen] = useState(false);
  const [detailFb, setDetailFb] = useState<any>(null);
  const [walletOpen, setWalletOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "received" | "sent">("all");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const totalCoins = getTotalCoinsDistributed();
  const topReceiver = getTopReceiver();

  const filtered = useMemo(() => {
    let list = feedbacks;
    if (tab === "received") list = list.filter((f: any) => f.receiverId === user?.id);
    if (tab === "sent") list = list.filter((f: any) => f.senderId === user?.id);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((f: any) =>
        f.senderName.toLowerCase().includes(q) ||
        f.receiverName.toLowerCase().includes(q) ||
        f.message.toLowerCase().includes(q)
      );
    }
    if (typeFilter) list = list.filter((f: any) => f.cultureValueTitle === typeFilter);
    if (deptFilter) list = list.filter((f: any) => f.departmentId === deptFilter);
    return list;
  }, [feedbacks, tab, search, typeFilter, deptFilter, user?.id]);

  const departments = useMemo(() => {
    const set = new Set<string>();
    feedbacks.forEach((f: any) => {
      if (f.departmentId) set.add(f.departmentId);
    });
    return Array.from(set).sort();
  }, [feedbacks]);

  const handleCreateFeedback = (data: any) => {
    createFeedback(data);
    setNewDialogOpen(false);
  };

  const cultureValues = useMemo(() => {
    const set = new Set<string>();
    feedbacks.forEach((f: any) => {
      if (f.cultureValueTitle) set.add(f.cultureValueTitle);
    });
    return Array.from(set).sort();
  }, [feedbacks]);

  return (
    <AppLayout>
      <GradientHeader
        title="Feedbacks"
        description="Reconheça e celebre os colaboradores"
        icon={MessageSquare}
        action={
          <Button onClick={() => setNewDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo Feedback
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground">Total de Moedas</p>
          <p className="text-3xl font-bold text-yellow-600">{totalCoins}</p>
          <p className="text-xs text-muted-foreground mt-1">{feedbacks.length} feedbacks</p>
        </div>
        {topReceiver && (
          <div className="bg-white rounded-lg p-4 border border-border">
            <p className="text-sm text-muted-foreground">Mais Reconhecido</p>
            <p className="text-xl font-bold mt-2">{topReceiver.name}</p>
            <p className="text-xs text-muted-foreground">{topReceiver.coins} moedas</p>
          </div>
        )}
        <div className="bg-white rounded-lg p-4 border border-border">
          <Button onClick={() => setWalletOpen(true)} variant="outline" className="w-full gap-2">
            <Wallet className="w-4 h-4" />
            Minha Carteira
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg p-4 border border-border mb-6">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            {(["all", "received", "sent"] as const).map((t) => (
              <Button
                key={t}
                variant={tab === t ? "default" : "outline"}
                onClick={() => setTab(t)}
                className="capitalize"
              >
                {t === "all" ? "Todos" : t === "received" ? "Recebidos" : "Enviados"}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Tipo de feedback" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos os tipos</SelectItem>
                {cultureValues.map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {deptFilter && (
              <Button variant="outline" onClick={() => setDeptFilter("")}>
                Limpar filtros
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Feedbacks List */}
      <div className="space-y-3">
        {loadingFeedbacks ? (
          <>
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </>
        ) : filtered.length > 0 ? (
          filtered.map((fb: any) => (
            <div
              key={fb.id}
              onClick={() => setDetailFb(fb)}
              className="bg-white rounded-lg p-4 border border-border hover:border-primary cursor-pointer transition"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src={fb.senderAvatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${fb.senderName}`}
                      alt={fb.senderName}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="font-semibold text-sm">{fb.senderName}</span>
                    <span className="text-xs text-muted-foreground">→</span>
                    <img
                      src={fb.receiverAvatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${fb.receiverName}`}
                      alt={fb.receiverName}
                      className="w-8 h-8 rounded-full"
                    />
                    <span className="font-semibold text-sm">{fb.receiverName}</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2">{fb.message}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {fb.cultureValueTitle}
                    </span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      fb.status === "APPROVED" ? "bg-green-100 text-green-700" :
                      fb.status === "REJECTED" ? "bg-red-100 text-red-700" :
                      "bg-yellow-100 text-yellow-700"
                    }`}>
                      {fb.status}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-yellow-600 bg-yellow-100 px-3 py-1 rounded-full">
                    <Coins className="w-4 h-4" />
                    {fb.coins}
                  </span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">Nenhum feedback encontrado</p>
          </div>
        )}
      </div>

      <NewFeedbackDialog open={newDialogOpen} onOpenChange={setNewDialogOpen} onSubmit={handleCreateFeedback} isLoading={isCreatingFeedback} />
      {detailFb && <FeedbackDetailDialog feedback={detailFb} open={!!detailFb} onOpenChange={(open) => !open && setDetailFb(null)} />}
      <WalletDialog open={walletOpen} onOpenChange={setWalletOpen} />
    </AppLayout>
  );
}
