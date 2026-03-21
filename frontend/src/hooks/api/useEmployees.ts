import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, apiFetchPaginated } from "@/lib/api";
import type { Employee } from "@/data/types";
import { mapUser, type ApiUser } from "@/data/api-types";

export const employeeKeys = {
  all: ["employees"] as const,
  list: () => [...employeeKeys.all, "list"] as const,
  detail: (id: string) => [...employeeKeys.all, "detail", id] as const,
};

async function fetchEmployees(): Promise<Employee[]> {
  const result = await apiFetchPaginated<ApiUser>("/users?limit=100&active=true");
  // Enriquece com nome do departamento via join local (simples)
  return result.data.map(mapUser);
}

async function fetchEmployee(id: string): Promise<Employee> {
  const user = await apiFetch<ApiUser>(`/users/${id}`);
  return mapUser(user);
}

export function useEmployees() {
  return useQuery({
    queryKey: employeeKeys.list(),
    queryFn: fetchEmployees,
  });
}

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.detail(id ?? ""),
    queryFn: () => fetchEmployee(id!),
    enabled: !!id,
  });
}

export function useUpdateEmployeeStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      apiFetch(`/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ active }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}

export interface CreateEmployeeInput {
  name: string;
  email: string;
  password: string;
  avatarUrl?: string;
  birthDate?: string;
  departmentId?: string;
}

export function useCreateEmployee() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEmployeeInput) =>
      apiFetch("/users", {
        method: "POST",
        body: JSON.stringify(input),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: employeeKeys.all }),
  });
}
