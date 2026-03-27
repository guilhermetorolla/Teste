import { useState, useMemo } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { GradientHeader } from "@/components/shared/GradientHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useFeedbacksAPI } from "@/hooks/api/useFeedbacksAPI";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Shield, CheckCircle, XCircle, Search, Coins } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ApprovalsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { feedbacks, loadingFeedbacks, approveFeedback, rejectFeedback, isApprovingFeedback, isRejectingFeedback } = useFeedbacksAPI();

  const [search, setSearch] = useState("");
  const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectDialog, setShowRejectDialog] = useState(false);

  // Get pending feedbacks
  const pendingFeedbacks = useMemo(() => {
    let list = feedbacks.filter((f: any) => f.status === "PENDING");
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((f: any) =>
        f.senderName.toLowerCase().includes(q) ||
        f.receiverName.toLowerCase().includes(q) ||
        f.message.toLowerCase().includes(q)
      );
    }
    return list;
  }, [feedbacks, search]);

  const approvedCount = feedbacks.filter((f: any) => f.status === "APPROVED").length;
  const rejectedCount = feedbacks.filter((f: any) => f.status === "REJECTED").length;

  const handleApprove = (feedback: any) => {
    approveFeedback({ id: feedback.id, notes: `Aprovado por ${user?.name}` });
    setSelectedFeedback(null);
  };

  const handleRejectClick = (feedback: any) => {
    setSelectedFeedback(feedback);
    setShowRejectDialog(true);
  };

  const handleRejectSubmit = () => {
    if (!selectedFeedback || !rejectReason.trim()) {
      toast({ title: "Erro", description: "Informe o motivo da rejeição", variant: "destructive" });
      return;
    }
    rejectFeedback({ id: selectedFeedback.id, reason: rejectReason });
    setShowRejectDialog(false);
    setRejectReason("");
    setSelectedFeedback(null);
  };

  const isLoading = isApprovingFeedback || isRejectingFeedback;

  return (
    <AppLayout>
      <GradientHeader
        title="Aprovações"
        description="Revise e aprove feedbacks pendentes"
        icon={Shield}
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground">Pendentes</p>
          <p className="text-3xl font-bold text-yellow-600">{pendingFeedbacks.length}</p>
          <p className="text-xs text-muted-foreground mt-1">aguardando revisão</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground">Aprovados</p>
          <p className="text-3xl font-bold text-green-600">{approvedCount}</p>
          <p className="text-xs text-muted-foreground mt-1">total</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-border">
          <p className="text-sm text-muted-foreground">Rejeitados</p>
          <p className="text-3xl font-bold text-red-600">{rejectedCount}</p>
          <p className="text-xs text-muted-foreground mt-1">total</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg p-4 border border-border mb-6">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por nome ou mensagem..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      {/* Feedbacks List */}
      <div className="space-y-3">
        {loadingFeedbacks ? (
          <>
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </>
        ) : pendingFeedbacks.length > 0 ? (
          pendingFeedbacks.map((fb: any) => (
            <div
              key={fb.id}
              className="bg-white rounded-lg p-4 border border-border hover:border-primary transition"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <img
                      src={fb.senderAvatar || `https://api.dicebear.com/8.x/avataaars/svg?seed=${fb.senderName}`}
                      alt={fb.senderName}
                      className="w-8 h-8 rounded-full"
                    />
                    <div>
                      <p className="font-semibold text-sm">{fb.senderName}</p>
                      <p className="text-xs text-muted-foreground">para {fb.receiverName}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{fb.message}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{fb.cultureValueTitle}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-600 bg-yellow-100 px-2 py-1 rounded">
                      <Coins className="w-3 h-3" />
                      {fb.coins}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(fb.createdAt).toLocaleDateString("pt-BR")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => handleApprove(fb)}
                  disabled={isLoading}
                  className="flex-1 gap-2 bg-green-600 hover:bg-green-700"
                >
                  <CheckCircle className="w-4 h-4" />
                  Aprovar
                </Button>
                <Button
                  onClick={() => handleRejectClick(fb)}
                  disabled={isLoading}
                  variant="destructive"
                  className="flex-1 gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Rejeitar
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-white rounded-lg border border-border">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4 opacity-50" />
            <p className="text-muted-foreground">Nenhum feedback pendente</p>
            <p className="text-sm text-muted-foreground mt-1">Todos os feedbacks foram revisados!</p>
          </div>
        )}
      </div>

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rejeitar Feedback</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {selectedFeedback && (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium mb-1">Mensagem:</p>
                <p className="text-sm text-muted-foreground">{selectedFeedback.message}</p>
              </div>
            )}
            <div>
              <label className="text-sm font-medium mb-2 block">Motivo da rejeição:</label>
              <Textarea
                placeholder="Explique por que este feedback está sendo rejeitado..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="min-h-24"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRejectDialog(false)}>
              Cancelar
            </Button>
            <Button
              onClick={handleRejectSubmit}
              disabled={isLoading || !rejectReason.trim()}
              variant="destructive"
            >
              Rejeitar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
