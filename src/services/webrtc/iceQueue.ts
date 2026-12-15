// src/services/webrtc/iceQueue.ts
// Buffers ICE candidates arriving before remoteDescription is set and drains them in order.

const DEFAULT_PEER = "__default__";

export class IceCandidateQueue {
  private queues: Record<string, RTCIceCandidateInit[]> = {};

  enqueue(candidate: RTCIceCandidateInit, peerId: string = DEFAULT_PEER): void {
    (this.queues[peerId] ??= []).push(candidate);
  }

  // Clear queue before awaiting so candidates arriving mid-drain start a fresh buffer.
  async drain(
    pc: RTCPeerConnection | null,
    peerId: string = DEFAULT_PEER,
  ): Promise<void> {
    const queued = this.queues[peerId];
    if (!queued || queued.length === 0 || !pc) return;
    delete this.queues[peerId];
    for (const candidate of queued) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.warn("[webrtc] Error applying queued ICE candidate:", err);
      }
    }
  }

  clear(peerId?: string): void {
    if (peerId === undefined) this.queues = {};
    else delete this.queues[peerId];
  }
}
