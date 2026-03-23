// src/domain/repositories/INotificationRepository.ts

import type { Notification, CreateNotificationInput } from "../entities/Notification";

export interface INotificationRepository {
  findByUserId(userId: string, onlyUnread?: boolean): Promise<Notification[]>;
  create(input: CreateNotificationInput): Promise<Notification>;
  markAsRead(id: string): Promise<void>;
  markAllAsRead(userId: string): Promise<void>;
  countUnread(userId: string): Promise<number>;
  delete(id: string): Promise<void>;
}
