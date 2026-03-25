import { useCallback, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch, USE_MOCK } from "@/lib/api";
import type { ModerationEntry, ModerationStatus } from "@/data/moderationTypes";
import type { ModerationResult } from "@/data/moderationTypes";

const moderationKeys = {
  all: ["moderation"] as const,
  list: () => [...moderationKeys.all, "list"] as const,
};

export function useModerationStore() {
  const queryClient = useQueryClient();

  const { data: entries = [] } = useQuery({
    queryKey: moderationKeys.list(),
    queryFn: async (): Promise<ModerationEntry[]> => {
      if (USE_MOCK) return [];
      try {
        const result = await apiFetch<any[]>("/moderation?limit=200");
        return result.map((e: any) => ({
          id: e.id,
          contentType: e.contentType ?? "feedback",
          contentId: e.contentId ?? "",
          authorId: e.authorId ?? "",
          authorName: e.authorName ?? "",
          authorAvatar: e.authorAvatar ?? "",
          recipientId: e.recipientId,
          recipientName: e.recipientName,
          contentPreview: e.contentPreview ?? "",
          fullContent: e.fullContent ?? "",
          status: e.status?.toLowerCase() ?? "review",
          violations: e.violations ?? [],
          severity: e.severity ?? "low",
          reason: e.reason ?? "",
          confidence: e.confidence ?? 0,
          analyzedAt: e.analyzedAt ?? e.createdAt ?? new Date().toISOString(),
          resolvedAt: e.resolvedAt,
          resolvedBy: e.resolvedBy,
        }));
      } catch {
        return [];
      }
    },
    retry: false,
    staleTime: 30_000,
  });

  const addMutation = useMutation({
    mutationFn: async (data: {
      contentType: ModerationEntry["contentType"];
      contentId: string;
      authorId: string;
      authorName: string;
      authorAvatar: string;
      recipientId?: string;
      recipientName?: string;
      fullContent: string;
      result: ModerationResult;
    }) => {
      if (USE_MOCK) {
        // Return a local entry when in mock mode
        const entry: ModerationEntry = {
          id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          contentType: data.contentType,
          contentId: data.contentId,
          authorId: data.authorId,
          authorName: data.authorName,
          authorAvatar: data.authorAvatar,
          recipientId: data.recipientId,
          recipientName: data.recipientName,
          contentPreview: data.fullContent.slice(0, 120) + (data.fullContent.length > 120 ? "…" : ""),
          fullContent: data.fullContent,
          status: data.result.status,
          violations: data.result.violations,
          severity: data.result.severity,
          reason: data.result.reason,
          confidence: data.result.confidence,
          analyzedAt: new Date().toISOString(),
        };
        return entry;
      }
      return apiFetch<ModerationEntry>("/moderation", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moderationKeys.all });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status, resolvedBy }: { id: string; status: ModerationStatus; resolvedBy?: string }) => {
      if (USE_MOCK) return;
      return apiFetch(`/moderation/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status, resolvedBy }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: moderationKeys.all });
    },
  });

  const addEntry = useCallback(
    (data: Parameters<typeof addMutation.mutate>[0]) => {
      addMutation.mutate(data);
      // Return a temporary entry
      const entry: ModerationEntry = {
        id: `mod-${Date.now()}`,
        contentType: data.contentType,
        contentId: data.contentId,
        authorId: data.authorId,
        authorName: data.authorName,
        authorAvatar: data.authorAvatar,
        recipientId: data.recipientId,
        recipientName: data.recipientName,
        contentPreview: data.fullContent.slice(0, 120),
        fullContent: data.fullContent,
        status: data.result.status,
        violations: data.result.violations,
        severity: data.result.severity,
        reason: data.result.reason,
        confidence: data.result.confidence,
        analyzedAt: new Date().toISOString(),
      };
      return entry;
    },
    [addMutation]
  );

  const updateStatus = useCallback(
    (id: string, status: ModerationStatus, resolvedBy?: string) => {
      updateMutation.mutate({ id, status, resolvedBy });
    },
    [updateMutation]
  );

  const stats = useMemo(() => {
    const total = entries.length;
    const approved = entries.filter((e) => e.status === "approved").length;
    const blocked = entries.filter((e) => e.status === "blocked").length;
    const review = entries.filter((e) => e.status === "review").length;
    const rejected = entries.filter((e) => e.status === "rejected").length;
    const approvalRate = total > 0 ? Math.round((approved / total) * 100) : 0;
    return { total, approved, blocked, review, rejected, approvalRate };
  }, [entries]);

  return { entries, addEntry, updateStatus, stats };
}
