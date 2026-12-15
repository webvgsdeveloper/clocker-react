// src/config/webrtc.ts
/**
 * Shared WebRTC STUN and TURN server configuration for p2p calls and meeting rooms.
 */
import { env } from "./env";

const customTurnServers: RTCIceServer[] = [];

if (env.VITE_TURN_URL) {
  customTurnServers.push({
    // Admite varias URLs separadas por comas (udp, tcp, tls).
    urls: env.VITE_TURN_URL.split(",").map((url) => url.trim()),
    username: env.VITE_TURN_USERNAME || "",
    credential: env.VITE_TURN_PASSWORD || "",
  });
}

export const RTC_CONFIG: RTCConfiguration = {
  iceServers: [
    ...customTurnServers,
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun2.l.google.com:19302" },
    { urls: "stun:stun3.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
    { urls: "stun:global.stun.twilio.com:3478" },
  ],
  iceCandidatePoolSize: 10,
};

export const ICE_SERVERS = RTC_CONFIG;
