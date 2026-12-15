import type { Id } from "./common.types";

/** Contacto en la lista de chat (chat/list). */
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

/** Mensaje individual de una conversación (chat/messages/:id). */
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

/** Notificación del centro de notificaciones. */
export interface NotificationItem {
  id: Id;
  title: string;
  content: string;
  type?: string;
  read?: boolean;
  created_at?: string;
}

/** Fila de contacto del chat admin (DTO snake_case de la API). */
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

/** Mensaje del chat admin (DTO snake_case de la API). */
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
