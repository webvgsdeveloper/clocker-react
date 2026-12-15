// src/components/layout/notificationUtils.ts
import type { NotificationItem } from "./NotificationCard";

const IMPORTANT_TYPES = new Set(["error", "warning", "attendance"]);
export const isImportant = (n: NotificationItem): boolean =>
  n.priority === "high" || (n.type ? IMPORTANT_TYPES.has(n.type) : false);
