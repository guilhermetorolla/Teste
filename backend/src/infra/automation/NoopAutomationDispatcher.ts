// src/infra/automation/NoopAutomationDispatcher.ts

import type { IAutomationDispatcher, AutomationPayload } from "@domain/services/IAutomationDispatcher";
import type { AutomationEventType } from "@domain/entities/AutomationEvent";
import type { IAutomationRepository } from "@domain/repositories/IAutomationRepository";

/**
 * Implementação No-op (placeholder) do AutomationDispatcher.
 *
 * PONTO DE INTEGRAÇÃO FUTURA:
 * Esta classe será substituída por uma implementação real quando
 * o sistema de automação física estiver pronto para integração.
 *
 * Possíveis implementações futuras:
 * - HttpAutomationDispatcher: envia via HTTP/webhook
 * - WebSocketAutomationDispatcher: envia via WebSocket
 * - MqttAutomationDispatcher: envia via MQTT (IoT)
 * - QueueAutomationDispatcher: envia para fila (RabbitMQ/Redis)
 *
 * Para trocar a implementação:
 *   1. Crie uma nova classe que implemente IAutomationDispatcher
 *   2. Troque o binding em main.ts
 *   3. Nenhum use-case ou rota precisa mudar
 */
export class NoopAutomationDispatcher implements IAutomationDispatcher {
  constructor(private automationRepo: IAutomationRepository) {}

  async dispatch(payload: AutomationPayload): Promise<boolean> {
    // Log para desenvolvimento — em produção, aqui entraria o dispatch real
    console.log(
      `[AUTOMATION] Evento registrado (noop): ${payload.eventType} | source: ${payload.sourceType}:${payload.sourceId}`
    );
    // Retorna false pois o dispatch real ainda não está implementado
    // Quando a integração estiver pronta, retornará true após envio bem-sucedido
    return false;
  }

  async isConfigured(eventType: AutomationEventType): Promise<boolean> {
    const config = await this.automationRepo.findConfigByEventType(eventType);
    return !!config?.active && !!config?.endpoint;
  }
}
