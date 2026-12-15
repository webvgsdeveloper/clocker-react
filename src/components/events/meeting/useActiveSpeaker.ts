// src/components/events/meeting/useActiveSpeaker.ts
import { useEffect, useRef, useState } from "react";

export interface SpeakerEntry {
  id: string;
  stream?: MediaStream | null;
}

interface AnalyserNodeEntry {
  source: MediaStreamAudioSourceNode;
  analyser: AnalyserNode;
  data: Uint8Array<ArrayBuffer>;
}

export default function useActiveSpeaker(
  entries: SpeakerEntry[],
): string | null {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<Map<string, AnalyserNodeEntry>>(new Map());
  const rafRef = useRef<number | null>(null);

  const key = entries.map((e) => e.id).join(",");

  useEffect(() => {
    if (!entries.length) {
      setSpeakingId(null);
      return;
    }

    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;
    if (!ctxRef.current) ctxRef.current = new Ctx();
    const ctx = ctxRef.current;
    const nodes = nodesRef.current;

    // Attach analysers for new streams that carry audio.
    for (const { id, stream } of entries) {
      if (!stream || nodes.has(id)) continue;
      if (stream.getAudioTracks().length === 0) continue;
      try {
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        source.connect(analyser);
        nodes.set(id, {
          source,
          analyser,
          data: new Uint8Array(analyser.frequencyBinCount),
        });
      } catch {
        // Stream had no usable audio source; skip it.
      }
    }

    // Drop analysers for streams that left.
    const ids = new Set(entries.map((e) => e.id));
    for (const [id, node] of nodes) {
      if (!ids.has(id)) {
        try {
          node.source.disconnect();
        } catch {
          // Already disconnected.
        }
        nodes.delete(id);
      }
    }

    const tick = () => {
      let loudest: string | null = null;
      let max = 0;
      for (const [id, node] of nodes) {
        node.analyser.getByteFrequencyData(node.data);
        let sum = 0;
        for (let i = 0; i < node.data.length; i++) sum += node.data[i];
        const avg = sum / node.data.length;
        if (avg > max) {
          max = avg;
          loudest = id;
        }
      }
      setSpeakingId(max > 18 ? loudest : null);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [key, entries]);

  // Full teardown on unmount.
  useEffect(() => {
    const nodes = nodesRef.current;
    const ctx = ctxRef;
    return () => {
      for (const [, node] of nodes) {
        try {
          node.source.disconnect();
        } catch {
          // Already disconnected.
        }
      }
      nodes.clear();
      if (ctx.current) {
        ctx.current.close().catch(() => {});
        ctx.current = null;
      }
    };
  }, []);

  return speakingId;
}
