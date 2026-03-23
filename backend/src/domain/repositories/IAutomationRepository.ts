// src/domain/repositories/IAutomationRepository.ts

import type {
  AutomationEvent,
  CreateAutomationEventInput,
  AutomationConfig,
  CreateAutomationConfigInput,
  UpdateAutomationConfigInput,
} from "../entities/AutomationEvent";

export interface IAutomationRepository {
  // Events
  findEventById(id: string): Promise<AutomationEvent | null>;
  findPendingEvents(): Promise<AutomationEvent[]>;
  createEvent(input: CreateAutomationEventInput): Promise<AutomationEvent>;
  markDispatched(id: string): Promise<void>;
  markFailed(id: string, error: string): Promise<void>;

  // Config
  findConfigByEventType(eventType: string): Promise<AutomationConfig | null>;
  findAllConfigs(): Promise<AutomationConfig[]>;
  upsertConfig(input: CreateAutomationConfigInput): Promise<AutomationConfig>;
  updateConfig(id: string, input: UpdateAutomationConfigInput): Promise<AutomationConfig>;
}
