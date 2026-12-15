// src/components/events/meeting/VideoTile.tsx
import { useRef, useEffect, memo, type MouseEvent } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMicrophoneSlash,
  faDisplay,
  faCrown,
  faThumbtack,
} from "@fortawesome/free-solid-svg-icons";
import Image from "../../common/Image";

interface VideoTileProps {
  stream?: MediaStream | null;
  layoutId?: string;
  mirror?: boolean;
  isVideoOff?: boolean;
  isSharing?: boolean;
  isAudioMuted?: boolean;
  isHost?: boolean;
  name?: string;
  avatarSrc?: string;
  avatarBorderClass?: string;
  sharingLabel?: string;
  chipLabel?: string;
  pinTargetId?: string;
  isPinned?: boolean;
  onTogglePin?: (id?: string) => void;
  isActiveSpeaker?: boolean;
  isMainStage?: boolean;
  connectionState?: string | null;
}

// Shared presentation for a participant tile (local or remote). The parent
// owns the stream and media flags; this only renders and binds the <video>.
const VideoTile = memo(
  ({
    stream,
    layoutId,
    mirror = false,
    isVideoOff = false,
    isSharing = false,
    isAudioMuted = false,
    isHost = false,
    name,
    avatarSrc,
    avatarBorderClass = "border-vgsdarkblue",
    sharingLabel = "Screen",
    chipLabel,
    pinTargetId,
    isPinned = false,
    onTogglePin,
    isActiveSpeaker = false,
    isMainStage = false,
    connectionState = null,
  }: VideoTileProps) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
      const el = videoRef.current;
      if (el && stream) {
        if (el.srcObject !== stream) el.srcObject = stream;
        el.muted = true;
        el.play().catch(() => {});
      }
    }, [stream, isVideoOff]);

    const hasVideo =
      !isVideoOff &&
      !!stream &&
      stream.getVideoTracks().some((t) => t.enabled);

    // null => no indicator (local tile). Otherwise a small dot by quality.
    const connDotClass =
      connectionState == null
        ? null
        : connectionState === "connected"
        ? "bg-green-400"
        : connectionState === "failed" || connectionState === "disconnected"
        ? "bg-vgsred"
        : "bg-yellow-400 animate-pulse";

    const ringClass = isPinned
      ? "border-vgsdarkblue ring-2 ring-vgsdarkblue/50"
      : isActiveSpeaker
      ? "border-green-400 ring-2 ring-green-400/40"
      : "border-vgswhite/10";

    return (
      <motion.div
        layout
        layoutId={layoutId}
        transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.8 }}
        className={`relative bg-vgsblack rounded-xl overflow-hidden flex items-center justify-center border group transition-colors duration-200 ${ringClass} ${
          isMainStage ? "w-full h-full min-h-70" : "w-full h-full min-h-35"
        }`}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={() => videoRef.current?.play().catch(() => {})}
          className={`w-full h-full ${
            isSharing
              ? "object-contain bg-vgsblack"
              : mirror
              ? "object-cover -scale-x-100"
              : "object-cover"
          } ${hasVideo ? "block" : "hidden"}`}
        />

        {!hasVideo && (
          <div className="flex flex-col items-center justify-center p-4">
            <div className="relative">
              <Image
                src={avatarSrc}
                alt={name}
                className={`${
                  isMainStage
                    ? "w-24 h-24 sm:w-32 sm:h-32"
                    : "w-14 h-14 sm:w-18 sm:h-18"
                } rounded-full object-cover border-2 ${avatarBorderClass}`}
              />
              {isAudioMuted && (
                <span className="absolute bottom-0 right-0 bg-vgsred text-vgswhite rounded-full p-1.5 flex items-center justify-center">
                  <FontAwesomeIcon icon={faMicrophoneSlash} className="text-[10px]" />
                </span>
              )}
            </div>
            <span
              className={`mt-2.5 font-medium text-vgswhite/90 text-center truncate max-w-45 ${
                isMainStage ? "text-sm sm:text-base" : "text-xs"
              }`}
            >
              {name}
            </span>
          </div>
        )}

        {onTogglePin && (
          <button
            type="button"
            onClick={(e: MouseEvent) => {
              e.stopPropagation();
              onTogglePin(pinTargetId);
            }}
            className={`absolute top-2.5 left-2.5 p-1.5 sm:p-2 rounded-lg text-xs transition-all duration-200 z-10 ${
              isPinned
                ? "bg-vgsdarkblue text-vgswhite opacity-100 ring-2 ring-vgswhite/20"
                : "bg-vgsblack/60 text-vgswhite/80 hover:text-vgswhite hover:bg-vgsblack/90 opacity-0 group-hover:opacity-100"
            }`}
            title={isPinned ? "Unpin from main stage" : "Pin to main stage"}
          >
            <FontAwesomeIcon
              icon={faThumbtack}
              className={isPinned ? "rotate-45" : ""}
            />
          </button>
        )}

        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2 bg-vgsblack/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs text-vgswhite max-w-[85%]">
          {connDotClass && (
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${connDotClass}`}
              title={`Connection: ${connectionState}`}
            />
          )}
          <span className="font-medium truncate">{chipLabel}</span>
          {isHost && (
            <span className="bg-vgsred text-vgswhite font-semibold text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 shrink-0">
              <FontAwesomeIcon icon={faCrown} /> Host
            </span>
          )}
          {isAudioMuted && (
            <FontAwesomeIcon
              icon={faMicrophoneSlash}
              className="text-vgsred text-xs shrink-0"
              title="Mic muted"
            />
          )}
        </div>

        {isSharing && (
          <div className="absolute top-2.5 right-2.5 bg-vgsdarkblue text-vgswhite text-[10px] px-2 py-1 rounded-lg flex items-center gap-1.5 font-semibold z-10">
            <FontAwesomeIcon icon={faDisplay} /> {sharingLabel}
          </div>
        )}
      </motion.div>
    );
  },
);

VideoTile.displayName = "VideoTile";

export default VideoTile;

export type { VideoTileProps };
