import type { Id } from "./common.types";

/** Dirección/medio de una llamada 1-a-1. */
export type CallType = "audio" | "video" | "screen";

/** Estado de la máquina de llamadas 1-a-1. */
export type CallStatus =
  | "idle"
  | "calling"
  | "ringing"
  | "connecting"
  | "in-call"
  | "ended";

/** Información del interlocutor en una llamada. */
export interface CallerInfo {
  userId: Id;
  nombre?: string;
  foto?: string | null;
  avatar?: string | null;
}

/**
 * Llamada reanudable tras un F5, persistida en sessionStorage bajo la clave
 * `clocker_active_call`.
 */
export interface ResumableCall {
  callId?: string;
  peer: CallerInfo;
  type: CallType;
  startedAt?: number;
}

/** Dispositivos de entrada/salida disponibles (ver services/webrtc/media.ts). */
export interface MediaDeviceList {
  cameras: MediaDeviceInfo[];
  microphones: MediaDeviceInfo[];
  speakers: MediaDeviceInfo[];
}

/** Dispositivos seleccionados actualmente (selector de cámara/micrófono). */
export interface SelectedDevices {
  cameraId?: string | null;
  microphoneId?: string | null;
}
