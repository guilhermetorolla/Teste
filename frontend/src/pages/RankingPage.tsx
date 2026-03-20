import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { PageHeader } from "@/components/shared/PageHeader";
import { RankingList } from "@/components/shared/RankingList";
import { useRanking } from "@/hooks/api/useRanking";
import { useEmployees } from "@/hooks/api/useEmployees";
import { useDepartments } from "@/hooks/api/useDepartments";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, Coins } from "lucide-react";

export default function RankingPage() {
  const [tab, setTab] = useState<"geral" | "departamento">("geral");
  const [selectedDept, setSelectedDept] = useState("");

  const { data: ranking = [], isLoading } = useRanking();
  const { data: employees = [] } = useEmployees();
  const { data: departments = [] } = useDepartments();

  // Inicializa o departamento selecionado com o primeiro disponível
  if (!selectedDept && departments.length > 0) setSelectedDept(departments[0].id);

  const deptRanking = employees
    .filter((e) => e.departmentId === selectedDept)
    .sort((a, b) => b.points - a.points)
    .map((e, i) => ({
      rank: i + 1,
      employeeId: e.id,
      name: e.name,
      avatar: e.avatar,
      department: e.department,
      points: e.points,
    }));

  const top3 = ranking.slice(0, 3);

  return (
    <AppLayout>
      <PageHeader title="Ranking" description="Classificação dos colaboradores por reconhecimento" />

      {isLoading ? (
        <div className="flex justify-center gap-6 mb-10 pt-6">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="w-24 h-48 rounded-xl" />)}
        </div>
      ) : (
        <div className="flex items-end justify-center gap-4 mb-10 pt-6">
          {[top3[1], top3[0], top3[2]].map((entry, idx) => {
            if (!entry) return null;
            const heights = ["h-28", "h-36", "h-24"];
            const isFirst = idx === 1;
            return (
              <div key={entry.employeeId} className="flex flex-col items-center">
                <img
                  src={entry.avatar}
                  alt={entry.name}
                  className={`${isFirst ? "w-20 h-20" : "w-14 h-14"} rounded-full border-4 ${isFirst ? "border-accent shadow-gold" : "border-border"} bg-muted mb-2`}
                />
                <p className={`font-semibold text-foreground ${isFirst ? "text-base" : "text-sm"} text-center max-w-[100px] truncate`}>
                  {entry.name}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Coins className="w-3.5 h-3.5 text-accent" />
                  <span className="text-sm font-bold text-foreground">{entry.points}</span>
                </div>
                <div className={`${heights[idx]} w-20 sm:w-28 ${isFirst ? "bg-gradient-gold" : "bg-muted"} rounded-t-xl mt-3 flex items-start justify-center pt-3`}>
                  <Trophy className={`w-6 h-6 ${isFirst ? "text-gold-foreground" : "text-muted-foreground"}`} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex gap-2 mb-6">
        {(["geral", "departamento"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              tab === t ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {t === "geral" ? "Ranking Geral" : "Por Departamento"}
          </button>
        ))}
      </div>

      {tab === "departamento" && (
        <div className="mb-4">
          <select
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-input bg-card text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-4 md:p-6">
        {isLoading
          ? <Skeleton className="h-64 rounded-lg" />
          : <RankingList entries={tab === "geral" ? ranking : deptRanking} />
        }
      </div>
    </AppLayout>
  );
}
