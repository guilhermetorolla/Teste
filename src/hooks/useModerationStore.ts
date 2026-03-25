import { useState, useCallback, useEffect, useMemo } from "react";
import type { ModerationEntry, ModerationStatus } from "@/data/moderationTypes";
import type { ModerationResult } from "@/data/moderationTypes";

const STORAGE_KEY = "reconhece:moderation";

function load(): ModerationEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function save(data: ModerationEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useModerationStore() {
  const [entries, setEntries] = useState<ModerationEntry[]>(load);

  useEffect(() => save(entries), [entries]);

  const addEntry = useCallback(
    (data: {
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
      setEntries((prev) => [entry, ...prev]);
      return entry;
    },
    []
  );

  const updateStatus = useCallback((id: string, status: ModerationStatus, resolvedBy?: string) => {
    setEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? { ...e, status, resolvedAt: new Date().toISOString(), resolvedBy }
          : e
      )
    );
  }, []);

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
