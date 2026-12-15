import type { Id } from "./common.types";

export type CallType = "audio" | "video" | "screen";

export type CallStatus =
  | "idle"
  | "calling"
  | "ringing"
  | "connecting"
  | "in-call"
  | "ended";

export interface CallerInfo {
  userId: Id;
  nombre?: string;
  foto?: string | null;
  avatar?: string | null;
}

/** Resumable call persisted in sessionStorage (`clocker_active_call`). */
export interface ResumableCall {
  callId?: string;
  peer: CallerInfo;
  type: CallType;
  startedAt?: number;
}

export interface MediaDeviceList {
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
}

export interface SelectedDevices {
  cameraId?: string | null;
  microphoneId?: string | null;
}
