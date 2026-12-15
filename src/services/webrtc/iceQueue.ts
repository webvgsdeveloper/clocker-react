// src/services/webrtc/iceQueue.ts
// Buffers ICE candidates that arrive before a peer's remote description is set,
// then applies them in arrival order once the connection is ready. Both the
// 1-to-1 call (single peer) and the group meeting (many peers, keyed by
// socket id) share this logic; the queue ordering is deliberate (plan RIESGO #3)
// so we keep a single, insertion-ordered implementation.

const DEFAULT_PEER = "__default__";

export class IceCandidateQueue {
  private queues: Record<string, RTCIceCandidateInit[]> = {};

  // Buffer a candidate for a peer (defaults to the single-peer slot).
  enqueue(candidate: RTCIceCandidateInit, peerId: string = DEFAULT_PEER): void {
    (this.queues[peerId] ??= []).push(candidate);
  }

  // Apply every buffered candidate for a peer, in arrival order, then forget
  // them. The queue is cleared before awaiting so candidates arriving mid-drain
  // start a fresh buffer (matching the previous per-context behavior).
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

  // Forget buffered candidates for one peer, or all of them when no id is given.
  clear(peerId?: string): void {
    if (peerId === undefined) this.queues = {};
    else delete this.queues[peerId];
  }
}
