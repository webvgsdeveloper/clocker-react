// src/components/common/RemoteAudioStream.tsx
import { useEffect, useRef, memo } from "react";

interface RemoteAudioStreamProps {
  stream?: MediaStream | null;
  streamVersion?: number;
  isAudioMuted?: boolean;
}

// Keep mounted in DOM to prevent audio dropouts during layout toggles.
const RemoteAudioStream = memo(
  ({ stream, streamVersion, isAudioMuted }: RemoteAudioStreamProps) => {
    const audioRef = useRef<HTMLAudioElement>(null);

    useEffect(() => {
      if (audioRef.current && stream) {
        if (audioRef.current.srcObject !== stream) {
          audioRef.current.srcObject = stream;
        }
        audioRef.current.play().catch(() => {});
      }
    }, [stream, streamVersion]);

    return (
      <audio
        ref={audioRef}
        autoPlay
        muted={Boolean(isAudioMuted)}
        className="hidden"
      />
    );
  },
);

RemoteAudioStream.displayName = "RemoteAudioStream";

export default RemoteAudioStream;
