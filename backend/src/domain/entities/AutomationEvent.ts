// src/domain/entities/AutomationEvent.ts

export type AutomationEventType = "FEEDBACK_APPROVED" | "PRIZE_REDEEMED" | "MURAL_DISPLAY" | "CUSTOM";
export type AutomationEventStatus = "PENDING" | "DISPATCHED" | "FAILED" | "CANCELLED";

export interface AutomationEvent {
  id: string;
  type: AutomationEventType;
  status: AutomationEventStatus;
  payload: Record<string, unknown>;
  sourceId: string | null;
  sourceType: string | null;
  retries: number;
  lastError: string | null;
  dispatchedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateAutomationEventInput = Omit<AutomationEvent, "id" | "createdAt" | "updatedAt">;

export interface AutomationConfig {
  id: string;
  eventType: AutomationEventType;
  endpoint: string | null;
  method: string;
  headers: Record<string, string> | null;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateAutomationConfigInput = Omit<AutomationConfig, "id" | "createdAt" | "updatedAt">;
export type UpdateAutomationConfigInput = Partial<CreateAutomationConfigInput>;
