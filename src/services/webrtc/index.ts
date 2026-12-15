// src/services/webrtc/index.ts
// Public surface of the WebRTC layer: media acquisition/device helpers and the
// shared ICE candidate queue.
export {
  getLocalMedia,
  listMediaDevices,
  replaceTrackForPeers,
  getDeviceTrack,
} from "./media";
export { IceCandidateQueue } from "./iceQueue";
