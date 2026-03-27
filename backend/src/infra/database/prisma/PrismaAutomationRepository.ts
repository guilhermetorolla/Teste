// src/infra/database/prisma/PrismaAutomationRepository.ts

import type { IAutomationRepository } from "@domain/repositories/IAutomationRepository";
import type {
  AutomationEvent,
  CreateAutomationEventInput,
  AutomationConfig,
  CreateAutomationConfigInput,
  UpdateAutomationConfigInput,
} from "@domain/entities/AutomationEvent";
import { prisma } from "./client";

export class PrismaAutomationRepository implements IAutomationRepository {
  // ── Events ───────────────────────────────────────────────────────────────

  async findEventById(id: string): Promise<AutomationEvent | null> {
    return prisma.automationEvent.findUnique({ where: { id } }) as Promise<AutomationEvent | null>;
  }

  async findPendingEvents(): Promise<AutomationEvent[]> {
    return prisma.automationEvent.findMany({
      where: { status: "PENDING" },
      orderBy: { createdAt: "asc" },
    }) as Promise<AutomationEvent[]>;
  }

  async createEvent(input: CreateAutomationEventInput): Promise<AutomationEvent> {
    return prisma.automationEvent.create({ data: input as any }) as Promise<AutomationEvent>;
  }

  async markDispatched(id: string): Promise<void> {
    await prisma.automationEvent.update({
      where: { id },
      data: { status: "DISPATCHED", dispatchedAt: new Date() },
    });
  }

  async markFailed(id: string, error: string): Promise<void> {
    await prisma.automationEvent.update({
      where: { id },
      data: {
        status: "FAILED",
        lastError: error,
        retries: { increment: 1 },
      },
    });
  }

  // ── Config ───────────────────────────────────────────────────────────────

  async findConfigByEventType(eventType: string): Promise<AutomationConfig | null> {
    return prisma.automationConfig.findUnique({
      where: { eventType: eventType as any },
    }) as Promise<AutomationConfig | null>;
  }

  async findAllConfigs(): Promise<AutomationConfig[]> {
    return prisma.automationConfig.findMany({
      orderBy: { eventType: "asc" },
    }) as Promise<AutomationConfig[]>;
  }

  async upsertConfig(input: CreateAutomationConfigInput): Promise<AutomationConfig> {
    return prisma.automationConfig.upsert({
      where: { eventType: input.eventType as any },
      update: {
        endpoint: input.endpoint,
        method: input.method,
        headers: input.headers as any,
        active: input.active,
      },
      create: input as any,
    }) as Promise<AutomationConfig>;
  }

  async updateConfig(id: string, input: UpdateAutomationConfigInput): Promise<AutomationConfig> {
    return prisma.automationConfig.update({
      where: { id },
      data: input as any,
    }) as Promise<AutomationConfig>;
  }
}
