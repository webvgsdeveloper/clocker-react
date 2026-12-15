import type { Id } from "./common.types";

export interface EventType {
  id: Id;
  name: string;
  color?: string;
  icon?: string;
}

export interface MeetingSettings {
  allow_screen_share: boolean;
  mute_on_entry: boolean;
}

// API returns invitees either as bare IDs or objects with user_id/id.
export type EventInvitee = Id | { user_id?: Id; id?: Id };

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

export interface RemotePeer {
  socketId: string;
  userId?: Id;
  nombre?: string;
  stream?: MediaStream | null;
  isCameraOn?: boolean;
  isMicOn?: boolean;
  isScreenSharing?: boolean;
}

export interface MeetingState {
  code?: string;
  hostId?: Id;
  isHost?: boolean;
  peers?: Record<string, RemotePeer>;
}

// API DTO (snake_case); index signature retains extra backend fields.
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
  [key: string]: unknown;
}

// Socket payload for a meeting participant (distinct from RemotePeer).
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
