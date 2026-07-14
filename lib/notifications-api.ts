import { apiFetch } from "@/lib/api";
import type {
  CreateNotificationInput,
  Notification,
} from "@/lib/types/notification";

export async function fetchNotifications(): Promise<Notification[]> {
  const data = await apiFetch<{ notifications: Notification[] }>(
    "/api/notifications",
  );
  return data.notifications;
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<Notification> {
  const data = await apiFetch<{ notification: Notification }>(
    "/api/notifications",
    {
      method: "POST",
      body: JSON.stringify(input),
    },
  );
  return data.notification;
}
