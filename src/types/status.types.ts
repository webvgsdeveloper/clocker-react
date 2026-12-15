import type { Id } from "./common.types";

/** Fila de estado operativo de un colaborador en el monitoreo en tiempo real. */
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

/**
 * Fila del historial de estados que devuelve status/history y consume el panel
 * de historial (nombres de campo del endpoint: started_at/ended_at/duration).
 */
export interface HistoryRecord {
  history_id?: Id;
  status?: string;
  nombre?: string;
  started_at?: string;
  ended_at?: string | null;
  duration_minutes?: number | null;
}

/** Entrada del historial de cambios de estado (status/history). */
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

/** Métricas de asistencia personal (users/my-stats). */
export interface AttendanceMetrics {
  totalSeconds?: number;
  overrateSeconds?: number;
  byStatus?: Record<string, number>;
  [metric: string]: unknown;
}

/**
 * Usuario con estado tal como lo consume el panel admin (DTO snake_case de la
 * API: current_status / last_update / profile_picture).
 */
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
