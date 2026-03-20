import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, apiFetchPaginated } from "@/lib/api";
import type { Feedback } from "@/data/types";
import { mapFeedback, type ApiFeedback } from "@/data/api-types";

export interface CreateFeedbackInput {
  toId: string;
  departmentId?: string;
  valueId: string;
  valueName: string;
  message: string;
  coins: number;
}

export const feedbackKeys = {
  all: ["feedbacks"] as const,
  list: (filters?: Record<string, string>) => [...feedbackKeys.all, "list", filters] as const,
  pending: () => [...feedbackKeys.all, "pending"] as const,
  detail: (id: string) => [...feedbackKeys.all, "detail", id] as const,
};

async function fetchFeedbacks(status?: string): Promise<Feedback[]> {
  const qs = status ? `?status=${status.toUpperCase()}&limit=100` : "?limit=100";
  const result = await apiFetchPaginated<ApiFeedback>(`/feedbacks${qs}`);
  return result.data.map(mapFeedback);
}

async function fetchFeedback(id: string): Promise<Feedback> {
  const f = await apiFetch<ApiFeedback>(`/feedbacks/${id}`);
  return mapFeedback(f);
}

async function createFeedback(input: CreateFeedbackInput): Promise<Feedback> {
  const f = await apiFetch<ApiFeedback>("/feedbacks", {
    method: "POST",
    body: JSON.stringify({
      receiverId: input.toId,
      departmentId: input.departmentId,
      cultureValueId: input.valueId,
      message: input.message,
      coins: input.coins,
    }),
  });
  return mapFeedback(f);
}

export function useFeedbacks(status?: string) {
  return useQuery({
    queryKey: feedbackKeys.list(status ? { status } : undefined),
    queryFn: () => fetchFeedbacks(status),
  });
}

export function usePendingFeedbacks() {
  return useQuery({
    queryKey: feedbackKeys.pending(),
    queryFn: () => fetchFeedbacks("PENDING"),
  });
}

export function useFeedback(id: string | undefined) {
  return useQuery({
    queryKey: feedbackKeys.detail(id ?? ""),
    queryFn: () => fetchFeedback(id!),
    enabled: !!id,
  });
}

export function useCreateFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createFeedback,
    onSuccess: () => qc.invalidateQueries({ queryKey: feedbackKeys.all }),
  });
}

export function useApproveFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes?: string }) =>
      apiFetch(`/feedbacks/${id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ notes }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: feedbackKeys.all }),
  });
}

export function useRejectFeedback() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      apiFetch(`/feedbacks/${id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: feedbackKeys.all }),
  });
}
