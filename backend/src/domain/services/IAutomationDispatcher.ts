// src/domain/services/IAutomationDispatcher.ts

import type { AutomationEventType } from "../entities/AutomationEvent";

/**
 * Contrato para despacho de eventos de automação.
 *
 * Implementação futura: pode ser via HTTP/webhook, WebSocket, MQTT,
 * fila de mensagens (RabbitMQ, Redis), ou integração direta com
 * o sistema de automação física existente.
 *
 * A implementação atual (NoopAutomationDispatcher) apenas registra
 * o evento no banco — o dispatch real será implementado quando
 * a integração com o sistema físico estiver pronta.
 */
export interface AutomationPayload {
  eventType: AutomationEventType;
  sourceId: string;
  sourceType: string;
  data: Record<string, unknown>;
  timestamp: string;
}

export interface IAutomationDispatcher {
  /**
   * Despacha um evento de automação.
   * Retorna true se o dispatch foi bem-sucedido.
   */
  dispatch(payload: AutomationPayload): Promise<boolean>;

  /**
   * Verifica se o dispatcher está configurado e ativo
   * para um determinado tipo de evento.
   */
  isConfigured(eventType: AutomationEventType): Promise<boolean>;
}
