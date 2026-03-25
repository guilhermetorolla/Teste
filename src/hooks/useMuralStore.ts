import { useState, useEffect, useCallback, useRef } from "react";
import type { FeedbackEntry } from "@/data/feedbackTypes";
import type { AutomationEvent, MuralConfig } from "@/data/muralTypes";
import { DEFAULT_MURAL_CONFIG } from "@/data/muralTypes";

const CONFIG_KEY = "reconhece:mural-config";
const EVENTS_KEY = "reconhece:mural-events";
const SEEN_KEY = "reconhece:mural-seen";

function loadConfig(): MuralConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    return raw ? { ...DEFAULT_MURAL_CONFIG, ...JSON.parse(raw) } : DEFAULT_MURAL_CONFIG;
  } catch { return DEFAULT_MURAL_CONFIG; }
}

function loadEvents(): AutomationEvent[] {
  try {
    const raw = localStorage.getItem(EVENTS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function loadSeen(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch { return new Set(); }
}

/**
 * Hook for the Mural page.
 * Polls localStorage for new approved feedbacks (simulates real-time).
 * Ready for future replacement with websocket/SSE/polling API.
 */
export function useMuralStore(feedbacks: FeedbackEntry[]) {
  const [config, setConfig] = useState<MuralConfig>(loadConfig);
  const [automationEvents, setAutomationEvents] = useState<AutomationEvent[]>(loadEvents);
  const [seenIds, setSeenIds] = useState<Set<string>>(loadSeen);
  const [newFeedback, setNewFeedback] = useState<FeedbackEntry | null>(null);
  const prevCountRef = useRef(feedbacks.length);

  // Persist config
  useEffect(() => {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(automationEvents));
  }, [automationEvents]);

  useEffect(() => {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seenIds]));
  }, [seenIds]);

  // Detect new feedbacks (polling simulation)
  useEffect(() => {
    if (feedbacks.length > prevCountRef.current) {
      const latest = feedbacks[0];
      if (latest && !seenIds.has(latest.id)) {
        setNewFeedback(latest);
        setSeenIds((prev) => new Set([...prev, latest.id]));

        // Create automation event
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
            dispatched: true, // In mock, always dispatched
          };
          setAutomationEvents((prev) => [event, ...prev.slice(0, 49)]);

          // Future: dispatch to webhook/API here
          // await fetch(config.webhookUrl, { method: 'POST', body: JSON.stringify(event) });
          console.log("[Mural] Automation event dispatched:", event);
        }

        // Clear highlight after duration
        setTimeout(() => {
          setNewFeedback(null);
        }, config.highlightDuration * 1000);
      }
    }
    prevCountRef.current = feedbacks.length;
  }, [feedbacks.length]);

  // Filtered feedbacks by department
  const filteredFeedbacks = config.departmentFilter === "all"
    ? feedbacks
    : feedbacks.filter(
        (f) => f.toDepartment === config.departmentFilter || f.fromDepartment === config.departmentFilter
      );

  const updateConfig = useCallback((partial: Partial<MuralConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  }, []);

  const dismissHighlight = useCallback(() => {
    setNewFeedback(null);
  }, []);

  return {
    config,
    updateConfig,
    filteredFeedbacks: filteredFeedbacks.slice(0, config.historyLimit),
    newFeedback,
    dismissHighlight,
    automationEvents,
  };
}
