import type { Id } from "./common.types";

/** Tipo de evento corporativo (events/types). */
export interface EventType {
  id: Id;
  name: string;
  color?: string;
  icon?: string;
}

/** Ajustes de la reunión asociada a un evento. */
export interface MeetingSettings {
  allow_screen_share: boolean;
  mute_on_entry: boolean;
}

/**
 * Invitado/participante tal como llega en el DTO: a veces un id suelto, a veces
 * un objeto con user_id/id.
 */
export type EventInvitee = Id | { user_id?: Id; id?: Id };

/** Evento/reunión corporativa. */
export interface ClockerEvent {
  id: Id;
  title?: string;
  description?: string;
  type_id?: Id;
  start_date?: string;
  end_date?: string;
  status?: string;
  join_code?: string;
  workgroup_id?: Id;
  is_meeting?: boolean;
}

/** Peer remoto dentro de una sala de reunión WebRTC Mesh. */
export interface RemotePeer {
  socketId: string;
  userId?: Id;
  nombre?: string;
  stream?: MediaStream | null;
  isCameraOn?: boolean;
  isMicOn?: boolean;
  isScreenSharing?: boolean;
}

/** Estado agregado de una reunión en curso. */
export interface MeetingState {
  code?: string;
  hostId?: Id;
  isHost?: boolean;
  peers?: Record<string, RemotePeer>;
}

/**
 * Evento tal como lo entrega la API para la UI (claves snake_case, superset de
 * {@link ClockerEvent}). Lleva una firma de índice para los campos auxiliares
 * que el backend añade; los campos enumerados conservan su tipo preciso.
 */
export interface EventRecord {
  id: Id;
  title?: string;
  description?: string;
  status?: string;
  event_type?: string;
  event_type_name?: string;
  event_type_id?: Id;
  type_id?: Id;
  start_time?: string | null;
  end_time?: string | null;
  location?: string;
  organizer_id?: Id;
  organizer_name?: string;
  organizer_profile_picture?: string | null;
  is_my_organized_event?: boolean;
  am_i_organizer?: boolean;
  my_attendance_status?: string;
  total_participants?: number;
  total_invited?: number;
  total_attended?: number;
  has_meeting?: boolean;
  meeting_code?: string | null;
  meeting_type?: string;
  target_type?: string;
  target_workgroup_id?: Id;
  workgroup_id?: Id;
  workgroup_name?: string;
  invitee_ids?: Id[];
  invitees?: EventInvitee[];
  participants?: EventInvitee[];
  meeting_settings?: MeetingSettings;
  // DTO flexible de la API: cualquier otro campo auxiliar que el backend añada
  // llega sin un contrato fijo durante la migración.
  [key: string]: unknown;
}

/**
 * Participante de una reunión tal como lo entrega el backend por socket
 * (claves snake_case). Es un contrato distinto de {@link RemotePeer}.
 */
export interface MeetingPeer {
  socket_id: string;
  name?: string;
  profile_picture?: string;
  stream?: MediaStream | null;
  is_video_off?: boolean;
  is_sharing?: boolean;
  is_audio_muted?: boolean;
  is_host?: boolean;
  connection_state?: string | null;
}
