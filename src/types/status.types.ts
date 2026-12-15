import type { Id } from "./common.types";

export interface UserStatus {
  user_id: Id;
  cedula?: string;
  nombre?: string;
  estado?: string;
  status?: string;
  foto?: string | null;
  avatar?: string | null;
  updated_at?: string;
  elapsed_seconds?: number;
}

export interface HistoryRecord {
  history_id?: Id;
  status?: string;
  nombre?: string;
  started_at?: string;
  ended_at?: string | null;
  duration_minutes?: number | null;
}

export interface StatusHistoryItem {
  id: Id;
  user_id: Id;
  nombre?: string;
  estado?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
  duration?: number;
  created_at?: string;
}

export interface AttendanceMetrics {
  totalSeconds?: number;
  overrateSeconds?: number;
  byStatus?: Record<string, number>;
  [metric: string]: unknown;
}

export interface AdminStatusUser {
  user_id: Id;
  cedula?: string;
  identification?: string;
  nombre?: string;
  profile_picture?: string | null;
  current_status?: string;
  last_update?: string | null;
  [key: string]: unknown;
}
