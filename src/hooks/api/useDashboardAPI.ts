import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { useFeedbacksAPI } from "./useFeedbacksAPI";
import { useEmployees } from "./useEmployees";

export interface DashboardKPI {
  title: string;
  value: string | number;
  gradient: string;
  shadow: string;
  sub: string;
}

export interface RankingEntry {
  id: string;
  position: number;
  name: string;
  avatar?: string;
  department: string;
  coins: number;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3333";

export function useDashboardAPI() {
  const { token, user } = useAuth();
  const { feedbacks, loadingFeedbacks } = useFeedbacksAPI();
  const { data: employees = [], isLoading: loadingEmployees } = useEmployees();

  // Fetch culture values for dashboard
  const {
    data: cultureValues = [],
    isLoading: loadingCulture,
  } = useQuery({
    queryKey: ["culture-values"],
    queryFn: async () => {
      if (!token) return [];

      const response = await fetch(`${API_URL}/culture-values`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) return [];

      const result = await response.json();
      return result.data || [];
    },
    enabled: !!token,
    staleTime: 60000, // 1 minute
  });

  // Calculate KPIs
  const calculateKPIs = (): DashboardKPI[] => {
    const totalCoins = feedbacks.reduce((sum: number, f: any) => sum + f.coins, 0);
    const activeEmployees = employees.filter((e: any) => e.status === "active").length;

    // Find top culture value
    const valueMap: Record<string, { title: string; count: number }> = {};
    feedbacks.forEach((f: any) => {
      if (f.cultureValueTitle) {
        if (!valueMap[f.cultureValueTitle]) {
          valueMap[f.cultureValueTitle] = { title: f.cultureValueTitle, count: 0 };
        }
        valueMap[f.cultureValueTitle].count++;
      }
    });
    const topValue = Object.values(valueMap).sort((a, b) => b.count - a.count)[0];

    return [
      {
        title: "Moedas Distribuídas",
        value: totalCoins.toLocaleString("pt-BR"),
        gradient: "bg-gradient-gold",
        shadow: "shadow-gold",
        sub: `${feedbacks.length} feedbacks`,
      },
      {
        title: "Reconhecimentos",
        value: feedbacks.length,
        gradient: "bg-gradient-celebration",
        shadow: "shadow-brand",
        sub: "total geral",
      },
      {
        title: "Colaboradores Ativos",
        value: activeEmployees,
        gradient: "bg-gradient-brand",
        shadow: "shadow-brand",
        sub: `de ${employees.length} total`,
      },
      {
        title: "Valor Mais Praticado",
        value: topValue?.title ?? "—",
        gradient: "bg-gradient-brand",
        shadow: "shadow-brand",
        sub: topValue ? `${topValue.count} menções` : "",
      },
    ];
  };

  // Calculate ranking
  const calculateRanking = (): RankingEntry[] => {
    const map: Record<string, { name: string; avatar?: string; dept: string; coins: number }> = {};

    feedbacks.forEach((fb: any) => {
      if (!map[fb.receiverId]) {
        const employee = employees.find((e: any) => e.id === fb.receiverId);
        map[fb.receiverId] = {
          name: fb.receiverName,
          avatar: fb.receiverAvatar,
          dept: employee?.department || "Geral",
          coins: 0,
        };
      }
      map[fb.receiverId].coins += fb.coins;
    });

    return Object.entries(map)
      .sort((a, b) => b[1].coins - a[1].coins)
      .slice(0, 5)
      .map(([id, data], i) => ({
        id,
        position: i + 1,
        name: data.name,
        avatar: data.avatar,
        department: data.dept,
        coins: data.coins,
      }));
  };

  // Get recent feedbacks
  const getRecentFeedbacks = (limit: number = 4) => {
    return feedbacks.slice(0, limit);
  };

  // Get top employees by points
  const getTopEmployees = (limit: number = 3) => {
    return [...employees]
      .sort((a: any, b: any) => b.points - a.points)
      .slice(0, limit);
  };

  // Export data as CSV
  const exportDashboardCSV = () => {
    const rows = [
      ["Nome", "Email", "Departamento", "Pontos", "Status"],
      ...employees.map((e: any) => [e.name, e.email, e.department, String(e.points), e.status]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reconhece-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return {
    kpis: calculateKPIs(),
    ranking: calculateRanking(),
    recentFeedbacks: getRecentFeedbacks(),
    topEmployees: getTopEmployees(),
    cultureValues,
    isLoading: loadingFeedbacks || loadingEmployees || loadingCulture,
    exportDashboardCSV,
  };
}
