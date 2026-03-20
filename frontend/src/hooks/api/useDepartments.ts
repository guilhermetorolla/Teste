// useDepartments.ts
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import type { Department } from "@/data/types";
import { mapDepartment, type ApiDepartment } from "@/data/api-types";

export const departmentKeys = {
  all: ["departments"] as const,
  list: () => [...departmentKeys.all, "list"] as const,
};

export function useDepartments() {
  return useQuery({
    queryKey: departmentKeys.list(),
    queryFn: async () => {
      const data = await apiFetch<ApiDepartment[]>("/departments");
      return data.map(mapDepartment);
    },
    staleTime: 1000 * 60 * 10,
  });
}
