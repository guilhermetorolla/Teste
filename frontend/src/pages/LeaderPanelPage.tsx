import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { KpiCard } from "@/components/shared/KpiCard";
import { RankingList } from "@/components/shared/RankingList";
import { FeedbackCard } from "@/components/shared/FeedbackCard";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useFeedbacks } from "@/hooks/api/useFeedbacks";
import { useAuth } from "@/hooks/useAuth";
import { Users, Coins, MessageSquare, Clock, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export default function LeaderPanelPage() {
  const { user } = useAuth();
  const { data: employees = [] } = useEmployees();
  const { data: feedbacks = [] } = useFeedbacks();

  const teamMembers = employees.filter((e) => e.departmentId === user?.departmentId);
  const teamFeedbacks = feedbacks.filter((f) => teamMembers.some((m) => m.id === f.toId));
  const pendingCount = teamFeedbacks.filter((f) => f.status === "pending").length;
  const totalPoints = teamMembers.reduce((acc, e) => acc + e.points, 0);

  const teamRanking = [...teamMembers]
    .sort((a, b) => b.points - a.points)
    .map((e, i) => ({
      rank: i + 1,
      employeeId: e.id,
      name: e.name,
      avatar: e.avatar,
      department: e.department,
      points: e.points,
    }));

  return (
    <AppLayout>
      <PageHeader
        title="Painel do Líder"
        description={`Gestão da equipe`}
        action={
          <Link to="/feedbacks/novo">
            <Button className="bg-gradient-brand text-primary-foreground shadow-brand hover:opacity-90 gap-2">
              <Plus className="w-4 h-4" /> Novo Feedback
            </Button>
          </Link>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <KpiCard title="Membros do Time" value={teamMembers.length} icon={Users} />
        <KpiCard title="Pontuação da Equipe" value={totalPoints} icon={Coins} variant="gold" />
        <KpiCard title="Feedbacks Criados" value={teamFeedbacks.length} icon={MessageSquare} />
        <KpiCard
          title="Pendentes"
          value={pendingCount}
          icon={Clock}
          change={pendingCount > 0 ? "Requer atenção" : "Tudo em dia"}
          changeType={pendingCount > 0 ? "negative" : "positive"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Ranking da Equipe</h2>
          <div className="bg-card border border-border rounded-xl p-4">
            <RankingList entries={teamRanking} />
          </div>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Últimos Feedbacks</h2>
          <div className="space-y-3">
            {teamFeedbacks.slice(0, 4).map((f) => <FeedbackCard key={f.id} feedback={f} />)}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
