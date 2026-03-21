import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { Department } from "@/data/types";

export const departmentKeys = {
  all: ["departments"] as const,
  list: () => [...departmentKeys.all, "list"] as const,
};

const mockDepartments: Department[] = [
  { id: "mock-dept-1", name: "Recursos Humanos", leader: "Ana Beatriz Costa", leaderId: "mock-1", employeeCount: 4, totalPoints: 320, color: "222 73% 33%" },
  { id: "mock-dept-2", name: "Tecnologia", leader: "Carlos Eduardo Lima", leaderId: "mock-2", employeeCount: 8, totalPoints: 580, color: "199 85% 55%" },
  { id: "mock-dept-3", name: "Financeiro", leader: "Fernanda Oliveira", leaderId: "mock-3", employeeCount: 3, totalPoints: 210, color: "150 60% 40%" },
  { id: "mock-dept-4", name: "Comercial", leader: "Juliana Ferreira", leaderId: "mock-5", employeeCount: 5, totalPoints: 410, color: "30 80% 55%" },
];

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.list(),
    queryFn: async (): Promise<Department[]> => {
      try {
        const data = await apiFetch<any[]>("/departments");
        return data.map((d) => ({
          id: d.id, name: d.name, leader: "", leaderId: "", employeeCount: 0, totalPoints: 0, color: "222 73% 33%",
        }));
      } catch {
        return mockDepartments;
      }
    },
    staleTime: 1000 * 60 * 10,
    retry: false,
  });
}
