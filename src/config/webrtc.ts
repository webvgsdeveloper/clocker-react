// src/config/webrtc.ts
import { env } from "./env";

const customTurnServers: RTCIceServer[] = [];

if (env.VITE_TURN_URL) {
  customTurnServers.push({
    // Supports multiple comma-separated URLs (udp, tcp, tls).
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
