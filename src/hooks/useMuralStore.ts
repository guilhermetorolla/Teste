import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch, USE_MOCK } from "@/lib/api";
import type { FeedbackEntry } from "@/data/feedbackTypes";
import type { AutomationEvent, MuralConfig } from "@/data/muralTypes";
import { DEFAULT_MURAL_CONFIG } from "@/data/muralTypes";

const CONFIG_KEY = "reconhece:mural-config";

function loadConfig(): MuralConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    return raw ? { ...DEFAULT_MURAL_CONFIG, ...JSON.parse(raw) } : DEFAULT_MURAL_CONFIG;
  } catch { return DEFAULT_MURAL_CONFIG; }
}

/**
 * Mural store — uses API for mural events, localStorage for config.
 * When API is available, fetches mural events from backend.
 * Falls back to feedbacks array when in mock mode.
 */
export function useMuralStore(feedbacks: FeedbackEntry[]) {
  const [config, setConfig] = useState<MuralConfig>(loadConfig);
  const [automationEvents, setAutomationEvents] = useState<AutomationEvent[]>([]);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [newFeedback, setNewFeedback] = useState<FeedbackEntry | null>(null);
  const prevCountRef = useRef(feedbacks.length);

  // Try to fetch mural events from API (non-blocking)
  const { data: muralEvents } = useQuery({
    queryKey: ["mural", "active"],
    queryFn: async () => {
      if (USE_MOCK) return null;
      try {
        return await apiFetch<any[]>("/mural/active");
      } catch {
        return null;
      }
    },
    retry: false,
    staleTime: 30_000,
    enabled: !USE_MOCK,
  });

  // Persist config
  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  }, [config]);

  // Detect new feedbacks
  useEffect(() => {
    if (feedbacks.length > prevCountRef.current) {
      const latest = feedbacks[0];
      if (latest && !seenIds.has(latest.id)) {
        setNewFeedback(latest);
        setSeenIds((prev) => new Set([...prev, latest.id]));

        if (config.enableAutomation) {
          const event: AutomationEvent = {
            id: `auto-${Date.now()}`,
            feedbackId: latest.id,
            type: "new_recognition",
            recipientName: latest.toName,
            senderName: latest.fromName,
            department: latest.toDepartment,
            coins: latest.coins,
            timestamp: new Date().toISOString(),
            dispatched: true,
          };
          setAutomationEvents((prev) => [event, ...prev.slice(0, 49)]);

          // In API mode, dispatch to backend
          if (!USE_MOCK) {
            apiFetch("/automation/dispatch", {
              method: "POST",
              body: JSON.stringify(event),
            }).catch(() => { /* silent */ });
          }
        }

        setTimeout(() => {
          setNewFeedback(null);
        }, config.highlightDuration * 1000);
      }
    }
    prevCountRef.current = feedbacks.length;
  }, [feedbacks.length]);

  // Filtered feedbacks by department
  const filteredFeedbacks = useMemo(() => {
    const list = config.departmentFilter === "all"
      ? feedbacks
      : feedbacks.filter(
          (f) => f.toDepartment === config.departmentFilter || f.fromDepartment === config.departmentFilter
        );
    return list.slice(0, config.historyLimit);
  }, [feedbacks, config.departmentFilter, config.historyLimit]);

  const updateConfig = useCallback((partial: Partial<MuralConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const dismissHighlight = useCallback(() => {
    setNewFeedback(null);
  }, []);

  return {
    config,
    updateConfig,
    filteredFeedbacks,
    newFeedback,
    dismissHighlight,
    automationEvents,
  };
}
