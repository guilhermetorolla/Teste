// src/application/use-cases/notifications/NotificationUseCases.ts

import type { INotificationRepository } from "@domain/repositories/INotificationRepository";

// ─── List User Notifications ──────────────────────────────────────────────────

export class ListUserNotificationsUseCase {
  constructor(private notifRepo: INotificationRepository) {}

  async execute(userId: string, onlyUnread = false) {
    return this.notifRepo.findByUserId(userId, onlyUnread);
  }
}

// ─── Count Unread Notifications ───────────────────────────────────────────────

export class CountUnreadNotificationsUseCase {
  constructor(private notifRepo: INotificationRepository) {}

  async execute(userId: string) {
    const count = await this.notifRepo.countUnread(userId);
    return { userId, unreadCount: count };
  }
}

// ─── Mark Notification As Read ────────────────────────────────────────────────

export class MarkNotificationReadUseCase {
  constructor(private notifRepo: INotificationRepository) {}

  async execute(id: string) {
    await this.notifRepo.markAsRead(id);
  }
}

// ─── Mark All Notifications As Read ───────────────────────────────────────────

export class MarkAllNotificationsReadUseCase {
  constructor(private notifRepo: INotificationRepository) {}

  async execute(userId: string) {
    await this.notifRepo.markAllAsRead(userId);
  }
}
