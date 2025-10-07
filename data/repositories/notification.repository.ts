import prisma from "@/lib/prisma";
import { z } from "zod";
import "server-only";

/**
 * Schéma Zod pour une Notification
 */
export const NotificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.string(),
  payload: z.string(), // JSON
  readAt: z.date().nullable(),
  createdAt: z.date(),
});

export type Notification = z.infer<typeof NotificationSchema>;

/**
 * Repository pour les Notifications
 */
export class NotificationRepository {
  /**
   * Crée une notification
   */
  async create(data: {
    userId: string;
    type: string;
    payload: Record<string, unknown>;
  }): Promise<Notification> {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        type: data.type,
        payload: JSON.stringify(data.payload),
      },
    });

    return NotificationSchema.parse(notification);
  }

  /**
   * Liste les notifications non lues d'un utilisateur
   */
  async listUnreadByUser(userId: string): Promise<Notification[]> {
    const notifications = await prisma.notification.findMany({
      where: {
        userId,
        readAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    return notifications.map((n) => NotificationSchema.parse(n));
  }

  /**
   * Liste toutes les notifications d'un utilisateur (lues + non lues)
   */
  async listByUser(userId: string, limit = 50): Promise<Notification[]> {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return notifications.map((n) => NotificationSchema.parse(n));
  }

  /**
   * Marque une notification comme lue
   */
  async markAsRead(id: string): Promise<Notification> {
    const notification = await prisma.notification.update({
      where: { id },
      data: { readAt: new Date() },
    });

    return NotificationSchema.parse(notification);
  }

  /**
   * Marque toutes les notifications d'un utilisateur comme lues
   */
  async markAllAsRead(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return result.count;
  }

  /**
   * Compte les notifications non lues
   */
  async countUnread(userId: string): Promise<number> {
    return prisma.notification.count({
      where: {
        userId,
        readAt: null,
      },
    });
  }
}

// Singleton
export const notificationRepository = new NotificationRepository();
