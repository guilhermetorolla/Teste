import type { FeedbackEntry } from "@/data/feedbackTypes";

/** Physical automation event — ready for future webhook/API/socket integration */
export interface AutomationEvent {
  id: string;
  feedbackId: string;
  type: "new_recognition";
  recipientName: string;
  senderName: string;
  department: string;
  coins: number;
  timestamp: string;
  /** Future: webhook URL, relay ID, device address, etc. */
  dispatched: boolean;
  dispatchTarget?: string;
}

export interface MuralConfig {
  departmentFilter: string; // "all" or specific department
  highlightDuration: number; // seconds to keep new item highlighted
  historyLimit: number; // max items in feed
  enableEffects: boolean;
  enableAutomation: boolean;
  carouselInterval: number; // seconds between carousel rotation
  showClock: boolean;
  institutionalMessage: string;
}

export const DEFAULT_MURAL_CONFIG: MuralConfig = {
  departmentFilter: "all",
  highlightDuration: 12,
  historyLimit: 20,
  enableEffects: true,
  enableAutomation: true,
  carouselInterval: 8,
  showClock: true,
  institutionalMessage: "Reconhecer é transformar. Cada feedback fortalece nossa cultura. 💚",
};
