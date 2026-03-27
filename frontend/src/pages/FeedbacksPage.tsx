import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { FeedbackCard } from "@/components/shared/FeedbackCard";
import { useFeedbacks } from "@/hooks/api/useFeedbacks";
import { useDepartments } from "@/hooks/api/useDepartments";
import { Plus, Filter, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function FeedbacksPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");

  const { data: feedbacks = [], isLoading } = useFeedbacks();
  const { data: departments = [] } = useDepartments();

  const filtered = feedbacks.filter((f) => {
    const matchStatus = !statusFilter || f.status === statusFilter;
    const matchDept = !deptFilter || f.toDepartment === departments.find((d) => d.id === deptFilter)?.name;
    return matchStatus && matchDept;
  });

  return (
    <AppLayout>
      <PageHeader
        title="Feedbacks"
        description={`${feedbacks.length} feedbacks registrados`}
        action={
          <Link to="/feedbacks/novo">
            <Button className="bg-gradient-brand text-primary-foreground shadow-brand hover:opacity-90 gap-2">
              <Plus className="w-4 h-4" /> Novo Feedback
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Todos os status</option>
          <option value="pending">Pendente</option>
          <option value="approved">Aprovado</option>
          <option value="rejected">Rejeitado</option>
        </select>
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
        >
          <option value="">Todos os departamentos</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      ) : (
        <>
          <div className="space-y-3">
            {filtered.map((f) => <FeedbackCard key={f.id} feedback={f} />)}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <Filter className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">Nenhum feedback encontrado</p>
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
