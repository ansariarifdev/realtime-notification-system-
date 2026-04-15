import { WebSocketServer, WebSocket } from "ws";
import { Server } from "http";
import { verifyToken } from "../services/auth";
import { addOnlineUser, removeOnlineUser, sendToUser } from "../lib/websocket";
import { getUnreadNotifications } from "../services/notification";

export function setupWebSocket(server: Server) {
  const wss = new WebSocketServer({ server });

  wss.on("connection", async (ws: WebSocket, req) => {
    const url = new URL(req.url || "", `http://${req.headers.host}`);
    const token = url.searchParams.get("token");

    if (!token) {
      ws.close(1008, "Token required");
      return;
    }

    const decoded = verifyToken(token);
    if (!decoded) {
      ws.close(1008, "Invalid token");
      return;
    }

    const userId = decoded.userId;
    addOnlineUser(userId, ws);

    try {
      const unreadNotifications = await getUnreadNotifications(userId);

      if (unreadNotifications.length > 0) {
        sendToUser(userId, {
          type: "INIT_NOTIFICATIONS",
          payload: {
            notifications: unreadNotifications,
          },
        });
      }
    } catch (error) {
      console.error("Failed to send init notifications:", error);
    }

    ws.on("message", (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === "MARK_READ" && message.payload?.userNotificationId) {
          const { markAsRead } = require("../services/notification");
          markAsRead(message.payload.userNotificationId, userId).catch(console.error);
        }
      } catch (error) {
        console.error("Failed to process WebSocket message:", error);
      }
    });

    ws.on("close", () => {
      removeOnlineUser(userId, ws);
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
      removeOnlineUser(userId, ws);
    });
  });

  return wss;
}
