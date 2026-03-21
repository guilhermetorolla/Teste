import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, apiFetchPaginated, USE_MOCK } from "@/lib/api";
import type { Employee } from "@/data/types";
import { mapUser, type ApiUser } from "@/data/api-types";

export const employeeKeys = {
  all: ["employees"] as const,
  list: () => [...employeeKeys.all, "list"] as const,
  detail: (id: string) => [...employeeKeys.all, "detail", id] as const,
};

const mockEmployees: Employee[] = [
  {
    id: "mock-1",
    name: "Ana Beatriz Costa",
    email: "ana.costa@empresa.com",
    avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=AnaBeatriz",
    role: "Coordenadora de RH",
    department: "Recursos Humanos",
    departmentId: "mock-dept-1",
    points: 142,
    status: "active",
    joinedAt: "2023-03-15T00:00:00Z",
  },
  {
    id: "mock-2",
    name: "Carlos Eduardo Lima",
    email: "carlos.lima@empresa.com",
    avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=CarlosEduardo",
    role: "Desenvolvedor Full Stack",
    department: "Tecnologia",
    departmentId: "mock-dept-2",
    points: 98,
    status: "active",
    joinedAt: "2023-06-01T00:00:00Z",
  },
  {
    id: "mock-3",
    name: "Fernanda Oliveira",
    email: "fernanda.oliveira@empresa.com",
    avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=FernandaOliveira",
    role: "Analista Financeiro",
    department: "Financeiro",
    departmentId: "mock-dept-3",
    points: 76,
    status: "active",
    joinedAt: "2024-01-10T00:00:00Z",
  },
  {
    id: "mock-4",
    name: "Rafael Mendes",
    email: "rafael.mendes@empresa.com",
    avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=RafaelMendes",
    role: "Designer UX/UI",
    department: "Tecnologia",
    departmentId: "mock-dept-2",
    points: 53,
    status: "active",
    joinedAt: "2024-04-22T00:00:00Z",
  },
  {
    id: "mock-5",
    name: "Juliana Ferreira",
    email: "juliana.ferreira@empresa.com",
    avatar: "https://api.dicebear.com/8.x/avataaars/svg?seed=JulianaFerreira",
    role: "Gerente Comercial",
    department: "Comercial",
    departmentId: "mock-dept-4",
    points: 31,
    status: "inactive",
    joinedAt: "2022-11-05T00:00:00Z",
  },
];

async function fetchEmployees(): Promise<Employee[]> {
  try {
    const result = await apiFetchPaginated<ApiUser>("/users?limit=100&active=true");
    return result.data.map(mapUser);
  } catch {
    // Fallback para dados mock quando o backend não está disponível
    return mockEmployees;
  }
}

async function fetchEmployee(id: string): Promise<Employee> {
  try {
    const user = await apiFetch<ApiUser>(`/users/${id}`);
    return mapUser(user);
  } catch {
    const found = mockEmployees.find((e) => e.id === id);
    if (found) return found;
    throw new Error("Colaborador não encontrado");
  }
}

export function useEmployees() {
  return useQuery({
    queryKey: employeeKeys.list(),
    queryFn: fetchEmployees,
    retry: false,
  });
}

export function useEmployee(id: string | undefined) {
  return useQuery({
    queryKey: employeeKeys.detail(id ?? ""),
    queryFn: () => fetchEmployee(id!),
    enabled: !!id,
    retry: false,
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
