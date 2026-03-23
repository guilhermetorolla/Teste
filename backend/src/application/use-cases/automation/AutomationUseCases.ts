// src/application/use-cases/automation/AutomationUseCases.ts

import type { IAutomationRepository } from "@domain/repositories/IAutomationRepository";
import type { IAutomationDispatcher, AutomationPayload } from "@domain/services/IAutomationDispatcher";
import type { AutomationEventType, CreateAutomationConfigInput, UpdateAutomationConfigInput } from "@domain/entities/AutomationEvent";
import { NotFoundError } from "@shared/errors/AppError";

// ─── Enqueue Automation Event ─────────────────────────────────────────────────

export class EnqueueAutomationEventUseCase {
  constructor(private automationRepo: IAutomationRepository) {}

  async execute(input: {
    type: AutomationEventType;
    sourceId: string;
    sourceType: string;
    payload: Record<string, unknown>;
  }) {
    return this.automationRepo.createEvent({
      type: input.type,
      status: "PENDING",
      payload: input.payload,
      sourceId: input.sourceId,
      sourceType: input.sourceType,
      retries: 0,
      lastError: null,
      dispatchedAt: null,
    });
  }
}

// ─── Process Pending Automation Events ────────────────────────────────────────

export class ProcessPendingEventsUseCase {
  constructor(
    private automationRepo: IAutomationRepository,
    private dispatcher: IAutomationDispatcher
  ) {}

  async execute() {
    const pending = await this.automationRepo.findPendingEvents();
    const results: { id: string; success: boolean; error?: string }[] = [];

    for (const event of pending) {
      const isConfigured = await this.dispatcher.isConfigured(event.type);
      if (!isConfigured) {
        // Ponto de integração futura — evento fica pendente até configuração
        results.push({ id: event.id, success: false, error: "Automação não configurada para este tipo de evento." });
        continue;
      }

      const payload: AutomationPayload = {
        eventType: event.type,
        sourceId: event.sourceId ?? "",
        sourceType: event.sourceType ?? "",
        data: event.payload as Record<string, unknown>,
        timestamp: new Date().toISOString(),
      };

      try {
        const success = await this.dispatcher.dispatch(payload);
        if (success) {
          await this.automationRepo.markDispatched(event.id);
          results.push({ id: event.id, success: true });
        } else {
          await this.automationRepo.markFailed(event.id, "Dispatch retornou false");
          results.push({ id: event.id, success: false, error: "Dispatch retornou false" });
        }
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        await this.automationRepo.markFailed(event.id, errorMsg);
        results.push({ id: event.id, success: false, error: errorMsg });
      }
    }

    return results;
  }
}

// ─── List Automation Configs ──────────────────────────────────────────────────

export class ListAutomationConfigsUseCase {
  constructor(private automationRepo: IAutomationRepository) {}

  async execute() {
    return this.automationRepo.findAllConfigs();
  }
}

// ─── Upsert Automation Config ─────────────────────────────────────────────────

export class UpsertAutomationConfigUseCase {
  constructor(private automationRepo: IAutomationRepository) {}

  async execute(input: CreateAutomationConfigInput) {
    return this.automationRepo.upsertConfig(input);
  }
}
