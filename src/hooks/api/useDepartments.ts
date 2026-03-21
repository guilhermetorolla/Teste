import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { Department } from "@/data/types";

import deptRh from "@/assets/dept-rh.jpg";
import deptTech from "@/assets/dept-tech.jpg";
import deptFinance from "@/assets/dept-finance.jpg";
import deptCommercial from "@/assets/dept-commercial.jpg";

export const departmentKeys = {
  all: ["departments"] as const,
  list: () => [...departmentKeys.all, "list"] as const,
};

const mockDepartments: Department[] = [
  { id: "mock-dept-1", name: "Recursos Humanos", description: "Gestão de pessoas, recrutamento e desenvolvimento organizacional", leader: "Ana Beatriz Costa", leaderId: "mock-1", employeeCount: 4, totalPoints: 320, color: "222 73% 33%", status: "active", createdAt: "2023-01-15T00:00:00Z", coverImage: deptRh },
  { id: "mock-dept-2", name: "Tecnologia", description: "Desenvolvimento de software, infraestrutura e inovação digital", leader: "Carlos Eduardo Lima", leaderId: "mock-2", employeeCount: 8, totalPoints: 580, color: "199 85% 55%", status: "active", createdAt: "2023-01-15T00:00:00Z", coverImage: deptTech },
  { id: "mock-dept-3", name: "Financeiro", description: "Controle financeiro, contabilidade e planejamento orçamentário", leader: "Fernanda Oliveira", leaderId: "mock-3", employeeCount: 3, totalPoints: 210, color: "150 60% 40%", status: "active", createdAt: "2023-03-20T00:00:00Z", coverImage: deptFinance },
  { id: "mock-dept-4", name: "Comercial", description: "Vendas, parcerias e relacionamento com clientes", leader: "Juliana Ferreira", leaderId: "mock-5", employeeCount: 5, totalPoints: 410, color: "30 80% 55%", status: "structuring", createdAt: "2024-06-10T00:00:00Z", coverImage: deptCommercial },
];

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.list(),
    queryFn: async (): Promise<Department[]> => {
      try {
        const data = await apiFetch<any[]>("/departments");
        return data.map((d) => ({
          id: d.id, name: d.name, description: d.description || "", leader: d.leader || "", leaderId: d.leaderId || "", employeeCount: d.employeeCount || 0, totalPoints: d.totalPoints || 0, color: d.color || "222 73% 33%", status: d.status || "active", createdAt: d.createdAt, coverImage: d.coverImage,
        }));
      } catch {
        return mockDepartments;
      }
    },
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}
