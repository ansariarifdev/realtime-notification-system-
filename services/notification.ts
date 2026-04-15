import { prisma } from "../lib/prisma";
import { createNotificationSchema } from "../schemas/notification";
import { sendToUser, isUserOnline } from "../lib/websocket";
import type { CreateNotificationInput } from "../schemas/notification";

export async function createNotification(input: CreateNotificationInput, senderId?: string) {
  const parsed = createNotificationSchema.safeParse(input);
  if (!parsed.success) {
    throw { status: 400, message: parsed.error.issues[0]?.message || "Invalid input" };
  }

  const { title, content, userIds } = parsed.data;

  const notification = await prisma.notification.create({
    data: {
      title,
      content,
    },
  });

  const userNotifications = await Promise.all(
    userIds.map((userId) =>
      prisma.userNotification.create({
        data: {
          userId,
          notificationId: notification.id,
          deliveredAt: isUserOnline(userId) ? new Date() : null,
        },
        include: {
          notification: true,
        },
      })
    )
  );

  for (const userNotification of userNotifications) {
    if (isUserOnline(userNotification.userId)) {
      sendToUser(userNotification.userId, {
        type: "NEW_NOTIFICATION",
        payload: {
          userNotificationId: userNotification.id,
          title: notification.title,
          content: notification.content,
        },
      });
    }
  }

  return {
    id: notification.id,
    title: notification.title,
    content: notification.content,
    createdAt: notification.createdAt,
    recipients: userIds.length,
  };
}

export async function getUserNotifications(userId: string) {
  const notifications = await prisma.userNotification.findMany({
    where: { userId },
    include: {
      notification: {
        select: {
          id: true,
          title: true,
          content: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      notification: {
        createdAt: "desc",
      },
    },
  });

  return notifications.map((un) => ({
    userNotificationId: un.id,
    id: un.notification.id,
    title: un.notification.title,
    content: un.notification.content,
    isRead: un.isRead,
    deliveredAt: un.deliveredAt,
    readAt: un.readAt,
    createdAt: un.notification.createdAt,
  }));
}

export async function getUnreadNotifications(userId: string) {
  const notifications = await prisma.userNotification.findMany({
    where: {
      userId,
      isRead: false,
    },
    include: {
      notification: {
        select: {
          id: true,
          title: true,
          content: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      notification: {
        createdAt: "desc",
      },
    },
  });

  return notifications.map((un) => ({
    userNotificationId: un.id,
    id: un.notification.id,
    title: un.notification.title,
    content: un.notification.content,
    isRead: un.isRead,
    deliveredAt: un.deliveredAt,
    readAt: un.readAt,
    createdAt: un.notification.createdAt,
  }));
}

export async function markAsRead(userNotificationId: string, userId: string) {
  const userNotification = await prisma.userNotification.findFirst({
    where: {
      id: userNotificationId,
      userId,
    },
  });

  if (!userNotification) {
    throw { status: 404, message: "Notification not found" };
  }

  const updated = await prisma.userNotification.update({
    where: { id: userNotificationId },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  return updated;
}
