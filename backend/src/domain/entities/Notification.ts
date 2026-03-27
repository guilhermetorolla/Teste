// src/domain/entities/Notification.ts

export type NotificationType =
  | "FEEDBACK_RECEIVED"
  | "FEEDBACK_APPROVED"
  | "FEEDBACK_REJECTED"
  | "PRIZE_REDEEMED"
  | "ANNOUNCEMENT"
  | "SYSTEM";

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

export type CreateNotificationInput = Omit<Notification, "id" | "createdAt">;
