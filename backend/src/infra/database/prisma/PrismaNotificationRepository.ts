// src/infra/database/prisma/PrismaNotificationRepository.ts

import type { INotificationRepository } from "@domain/repositories/INotificationRepository";
import type { Notification, CreateNotificationInput } from "@domain/entities/Notification";
import { prisma } from "./client";

export class PrismaNotificationRepository implements INotificationRepository {
  async findByUserId(userId: string, onlyUnread = false): Promise<Notification[]> {
    const where: Record<string, unknown> = { userId };
    if (onlyUnread) where.read = false;

    return prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
    }) as Promise<Notification[]>;
  }

  async create(input: CreateNotificationInput): Promise<Notification> {
    return prisma.notification.create({ data: input as any }) as Promise<Notification>;
  }

  async markAsRead(id: string): Promise<void> {
    await prisma.notification.update({ where: { id }, data: { read: true } });
  }

  async markAllAsRead(userId: string): Promise<void> {
    await prisma.notification.updateMany({
      where: { userId, read: false },
      data: { read: true },
    });
  }

  async countUnread(userId: string): Promise<number> {
    return prisma.notification.count({ where: { userId, read: false } });
  }

  async delete(id: string): Promise<void> {
    await prisma.notification.delete({ where: { id } });
  }
}
