// src/components/events/meeting/LocalVideoTile.tsx
import { memo } from "react";
import VideoTile from "./VideoTile";
import api from "../../../services/api";
import type { User } from "../../../types";

interface LocalVideoTileProps {
  localStream?: MediaStream | null;
  isAudioMuted?: boolean;
  isVideoOff?: boolean;
  isScreenSharing?: boolean;
  user?: User | null;
  isHost?: boolean;
  isPinned?: boolean;
  onTogglePin?: (id?: string) => void;
  isActiveSpeaker?: boolean;
  isMainStage?: boolean;
}

const LocalVideoTile = memo(
  ({
    localStream,
    isAudioMuted,
    isVideoOff,
    isScreenSharing,
    user,
    isHost,
    isPinned,
    onTogglePin,
    isActiveSpeaker = false,
    isMainStage = false,
  }: LocalVideoTileProps) => (
    <VideoTile
      stream={localStream}
      layoutId="tile-local"
      mirror={!isScreenSharing}
      isVideoOff={isVideoOff}
      isSharing={isScreenSharing}
      isAudioMuted={isAudioMuted}
      isHost={isHost}
      name={user?.nombre ? `${user.nombre} (You)` : "You"}
      chipLabel="You"
      avatarSrc={api.getFileUrl(user?.profile_picture, user?.nombre)}
      avatarBorderClass="border-vgsred"
      sharingLabel="Your screen"
      pinTargetId="local"
      isPinned={isPinned}
      onTogglePin={onTogglePin}
      isActiveSpeaker={isActiveSpeaker}
      isMainStage={isMainStage}
    />
  ),
);

LocalVideoTile.displayName = "LocalVideoTile";

export default LocalVideoTile;
