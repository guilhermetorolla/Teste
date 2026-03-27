import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { FeedbackCard } from "@/components/shared/FeedbackCard";
import { useFeedbacks, useApproveFeedback, useRejectFeedback } from "@/hooks/api/useFeedbacks";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function ApprovalsPage() {
  const { data: feedbacks = [], isLoading } = useFeedbacks();
  const approveMutation = useApproveFeedback();
  const rejectMutation = useRejectFeedback();

  const pending = feedbacks.filter((f) => f.status === "pending");
  const processed = feedbacks.filter((f) => f.status !== "pending");

  const handleApprove = async (id: string) => {
    try {
      await approveMutation.mutateAsync({ id });
      toast.success("Feedback aprovado!");
    } catch {
      toast.error("Erro ao aprovar feedback.");
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectMutation.mutateAsync({ id, reason: "Rejeitado pelo líder." });
      toast.info("Feedback rejeitado.");
    } catch {
      toast.error("Erro ao rejeitar feedback.");
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <PageHeader
        title="Aprovações"
        description={`${pending.length} feedbacks aguardando aprovação`}
      />

      {pending.length > 0 ? (
        <div className="space-y-3 mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
            Pendentes
          </h2>
          {pending.map((f) => (
            <FeedbackCard
              key={f.id}
              feedback={f}
              showActions
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 mb-8 bg-emerald-light rounded-xl">
          <p className="font-semibold text-primary">Tudo em dia!</p>
          <p className="text-sm text-muted-foreground mt-1">
            Não há feedbacks pendentes de aprovação.
          </p>
        </div>
      )}

      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
          Histórico
        </h2>
        {processed.map((f) => (
          <FeedbackCard key={f.id} feedback={f} />
        ))}
      </div>
    </AppLayout>
  );
}
