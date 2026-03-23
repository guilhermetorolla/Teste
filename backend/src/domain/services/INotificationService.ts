// src/domain/services/INotificationService.ts

import type { NotificationType } from "../entities/Notification";

/**
 * Contrato para envio de notificações.
 *
 * Implementação atual: salva no banco de dados (in-app notifications).
 * Implementações futuras: push notifications, e-mail, WebSocket real-time.
 */
export interface NotifyInput {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface INotificationService {
  notify(input: NotifyInput): Promise<void>;
  notifyMany(inputs: NotifyInput[]): Promise<void>;
}
