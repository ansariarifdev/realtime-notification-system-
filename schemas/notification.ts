import { z } from "zod";

export const createNotificationSchema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string().min(1, "Content is required"),
  userIds: z.array(z.string().uuid("Invalid user ID format")).min(1, "At least one user ID is required"),
});

export type CreateNotificationInput = z.infer<typeof createNotificationSchema>;
