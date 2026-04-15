import { Router } from "express";
import { authMiddleware, type AuthenticatedRequest } from "../middleware/auth";
import {
  createNotification,
  getUserNotifications,
  markAsRead,
} from "../services/notification";

const router = Router();

router.use(authMiddleware);

router.post("/", async (req: AuthenticatedRequest, res) => {
  try {
    const { title, content, userIds } = req.body;
    const result = await createNotification({ title, content, userIds }, req.userId);
    res.status(201).json(result);
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({ error: error.message || "Failed to create notification" });
  }
});

router.get("/", async (req: AuthenticatedRequest, res) => {
  try {
    const notifications = await getUserNotifications(req.userId!);
    res.status(200).json({ notifications });
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({ error: error.message || "Failed to fetch notifications" });
  }
});

router.patch("/:id/read", async (req: AuthenticatedRequest, res) => {
  try {
    const id = req.params.id as string;
    const result = await markAsRead(id, req.userId!);
    res.status(200).json({
      message: "Notification marked as read",
      userNotificationId: result.id,
      isRead: result.isRead,
      readAt: result.readAt,
    });
  } catch (error: any) {
    const status = error.status || 500;
    res.status(status).json({ error: error.message || "Failed to mark notification as read" });
  }
});

export default router;
