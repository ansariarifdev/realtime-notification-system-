import type { WebSocket } from "ws";

export const onlineUsers = new Map<string, Set<WebSocket>>();

export function addOnlineUser(userId: string, ws: WebSocket) {
  const sockets = onlineUsers.get(userId) || new Set();
  sockets.add(ws);
  onlineUsers.set(userId, sockets);
}

export function removeOnlineUser(userId: string, ws: WebSocket) {
  const sockets = onlineUsers.get(userId);
  if (sockets) {
    sockets.delete(ws);
    if (sockets.size === 0) {
      onlineUsers.delete(userId);
    }
  }
}

export function isUserOnline(userId: string): boolean {
  const sockets = onlineUsers.get(userId);
  return sockets !== undefined && sockets.size > 0;
}

export function sendToUser(userId: string, message: object) {
  const sockets = onlineUsers.get(userId);
  if (sockets) {
    const data = JSON.stringify(message);
    for (const socket of sockets) {
      if (socket.readyState === 1) {
        socket.send(data);
      }
    }
  }
}
