import type { Id } from "./common.types";

export interface ChatContact {
  id: Id;
  nombre?: string;
  estado?: string;
  foto?: string | null;
  avatar?: string | null;
  last_message?: string;
  unread_count?: number;
  is_muted?: boolean;
}

export interface ChatMessage {
  id: Id;
  sender_id: Id;
  receiver_id: Id;
  message?: string;
  file_url?: string | null;
  file_type?: string | null;
  created_at?: string;
  read?: boolean;
}

export interface NotificationItem {
  id: Id;
  title: string;
  content: string;
  type?: string;
  read?: boolean;
  created_at?: string;
}

export interface ChatContactRow {
  id?: Id;
  user_id?: Id;
  name?: string;
  profile_picture?: string | null;
  user_status?: string;
  is_muted?: boolean;
  last_message?: string;
  unread_count?: number;
  [key: string]: unknown;
}

export interface ChatMessageRow {
  id: Id;
  sender_id?: Id;
  receiver_id?: Id;
  message?: string;
  file_url?: string | null;
  file_type?: string | null;
  file_name?: string | null;
  created_at?: string;
  [key: string]: unknown;
}
