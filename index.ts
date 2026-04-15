import "dotenv/config";
import express from "express";
import { createServer } from "http";
import authRoutes from "./routes/auth";
import notificationRoutes from "./routes/notification";
import { setupWebSocket } from "./routes/websocket";

const app = express();
const server = createServer(app);

app.use(express.json());

app.use("/auth", authRoutes);
app.use("/notifications", notificationRoutes);

setupWebSocket(server);

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server running on ws://localhost:${PORT}`);
});
