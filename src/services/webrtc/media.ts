// src/services/webrtc/media.ts
// Shared WebRTC media helpers used by both CallContext (1-to-1) and
// MeetingContext (group), so the acquisition/device logic lives in one place.

import type { MediaDeviceList } from "../../types";

// getUserMedia with a graceful fallback to basic constraints when the ideal
// ones are rejected by the device/browser.
export const getLocalMedia = async (
  constraints: MediaStreamConstraints,
  fallback: MediaStreamConstraints,
): Promise<MediaStream> => {
  try {
    return await navigator.mediaDevices.getUserMedia(constraints);
  } catch (err) {
    console.warn("[webrtc] Falling back to basic media constraints:", err);
    return navigator.mediaDevices.getUserMedia(fallback);
  }
};

// List available input/output devices grouped by kind. Labels are only
// populated once media permission has been granted.
export const listMediaDevices = async (): Promise<MediaDeviceList> => {
  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return {
      cameras: devices.filter((d) => d.kind === "videoinput"),
      microphones: devices.filter((d) => d.kind === "audioinput"),
      speakers: devices.filter((d) => d.kind === "audiooutput"),
    };
  } catch (err) {
    console.warn("[webrtc] enumerateDevices failed:", err);
    return { cameras: [], microphones: [], speakers: [] };
  }
};

// Swap the first sender track of this kind on every peer connection, so a
// device change or screen share reaches all remote peers.
export const replaceTrackForPeers = (
  peerConnections: Record<string, RTCPeerConnection> | null | undefined,
  track: MediaStreamTrack,
): void => {
  Object.values(peerConnections || {}).forEach((pc) => {
    const sender = pc
      .getSenders()
      .find((s) => s.track && s.track.kind === track.kind);
    if (sender) sender.replaceTrack(track).catch(() => {});
  });
};

// Acquire a single camera or microphone track for a chosen deviceId.
export const getDeviceTrack = async (
  kind: "camera" | "microphone",
  deviceId: string,
): Promise<MediaStreamTrack> => {
  const isVideo = kind === "camera";
  const constraints: MediaStreamConstraints = isVideo
    ? {
        video: {
          deviceId: { exact: deviceId },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      }
    : { audio: { deviceId: { exact: deviceId } }, video: false };
  const stream = await navigator.mediaDevices.getUserMedia(constraints);
  return isVideo ? stream.getVideoTracks()[0] : stream.getAudioTracks()[0];
};
