// src/infra/notifications/DatabaseNotificationService.ts

import type { INotificationService, NotifyInput } from "@domain/services/INotificationService";
import type { INotificationRepository } from "@domain/repositories/INotificationRepository";

/**
 * Implementação de notificações via banco de dados (in-app).
 *
 * PONTO DE INTEGRAÇÃO FUTURA:
 * Para adicionar canais adicionais de notificação:
 *   - E-mail: criar EmailNotificationService
 *   - Push: criar PushNotificationService
 *   - WebSocket: criar RealtimeNotificationService
 *
 * Pode-se usar o padrão Composite para combinar múltiplos canais:
 *   class CompositeNotificationService implements INotificationService {
 *     constructor(private services: INotificationService[]) {}
 *     async notify(input) { await Promise.all(this.services.map(s => s.notify(input))); }
 *   }
 */
export class DatabaseNotificationService implements INotificationService {
  constructor(private notifRepo: INotificationRepository) {}

  async notify(input: NotifyInput): Promise<void> {
    await this.notifRepo.create({
      userId: input.userId,
      type: input.type,
      title: input.title,
      message: input.message,
      read: false,
      metadata: input.metadata ?? null,
    });
  }

  async notifyMany(inputs: NotifyInput[]): Promise<void> {
    await Promise.all(inputs.map((input) => this.notify(input)));
  }
}
