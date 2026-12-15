// src/components/events/meeting/MeetingParticipantsDrawer.tsx
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUsers,
  faXmark,
  faThumbtack,
  faMicrophone,
  faMicrophoneSlash,
  faCheck,
  faCopy,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../../common/Button";
import Image from "../../common/Image";
import api from "../../../services/api";
import type { MeetingPeer, User } from "../../../types";

interface ParticipantRowProps {
  name: string;
  avatar?: string;
  isHost?: boolean;
  isAudioMuted?: boolean;
  isPinned?: boolean;
  onPin: () => void;
}

const ParticipantRow = ({
  name,
  avatar,
  isHost,
  isAudioMuted,
  isPinned,
  onPin,
}: ParticipantRowProps) => (
  <div className="flex items-center justify-between p-2.5 rounded-lg bg-vgswhite/5 border border-vgswhite/5">
    <div className="flex items-center gap-2.5 min-w-0">
      <Image
        src={avatar}
        alt={name}
        className="w-8 h-8 rounded-full object-cover shrink-0"
      />
      <div className="min-w-0">
        <p className="text-xs font-medium text-vgswhite truncate">{name}</p>
        {isHost && (
          <span className="text-[10px] text-vgsred font-medium">Host</span>
        )}
      </div>
    </div>
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onPin}
        className={`p-1 text-xs transition-colors ${
          isPinned ? "text-vgsred" : "text-vgswhite/50 hover:text-vgswhite"
        }`}
        title={isPinned ? "Unpin" : "Pin to screen"}
      >
        <FontAwesomeIcon icon={faThumbtack} className={isPinned ? "rotate-45" : ""} />
      </button>
      <FontAwesomeIcon
        icon={isAudioMuted ? faMicrophoneSlash : faMicrophone}
        className={`text-xs ${isAudioMuted ? "text-vgsred" : "text-green-400"}`}
      />
    </div>
  </div>
);

interface ActiveMeetingInfo {
  isHost?: boolean;
  meetingCode?: string;
}

interface MeetingParticipantsDrawerProps {
  showParticipants?: boolean;
  onClose: () => void;
  totalParticipants?: number;
  user?: User | null;
  activeMeeting?: ActiveMeetingInfo | null;
  pinnedPeerId?: string | null;
  onTogglePin: (id: string) => void;
  isAudioMuted?: boolean;
  peersList: MeetingPeer[];
  copied?: boolean;
  onCopyCode: () => void;
}

const MeetingParticipantsDrawer = ({
  showParticipants,
  onClose,
  totalParticipants,
  user,
  activeMeeting,
  pinnedPeerId,
  onTogglePin,
  isAudioMuted,
  peersList,
  copied,
  onCopyCode,
}: MeetingParticipantsDrawerProps) => {
  return (
    <AnimatePresence>
      {showParticipants && (
        <motion.aside
          initial={{ x: 300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 300, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="w-full max-w-80 bg-vgsblack border-l border-vgswhite/10 p-5 flex flex-col z-20"
        >
          <div className="flex items-center justify-between pb-4 border-b border-vgswhite/10">
            <h3 className="text-sm font-semibold text-vgswhite flex items-center gap-2">
              <FontAwesomeIcon icon={faUsers} className="text-vgsred" />
              Participants ({totalParticipants})
            </h3>
            <Button
              type="button"
              variant="transparent"
              icon={faXmark}
              onClick={onClose}
              className="text-vgswhite/60 hover:text-vgswhite p-1 text-sm"
            />
          </div>

          <div className="flex-1 overflow-y-auto py-4 space-y-2.5 custom-scrollbar">
            <ParticipantRow
              name={`${user?.nombre || "You"} (You)`}
              avatar={api.getFileUrl(user?.profile_picture, user?.nombre)}
              isHost={activeMeeting?.isHost}
              isAudioMuted={isAudioMuted}
              isPinned={pinnedPeerId === "local"}
              onPin={() => onTogglePin("local")}
            />

            {peersList.map((peer) => (
              <ParticipantRow
                key={peer.socket_id}
                name={peer.name || "Participant"}
                avatar={api.getFileUrl(peer.profile_picture, peer.name)}
                isHost={peer.is_host}
                isAudioMuted={peer.is_audio_muted}
                isPinned={pinnedPeerId === peer.socket_id}
                onPin={() => onTogglePin(peer.socket_id)}
              />
            ))}
          </div>

          {activeMeeting?.meetingCode && (
            <div className="pt-4 border-t border-vgswhite/10 space-y-2">
              <p className="text-xs text-vgswhite/60">
                Share this code so others can join:
              </p>
              <div className="flex items-center justify-between p-2 rounded-lg bg-vgswhite/5 border border-vgswhite/10">
                <span className="font-mono text-sm font-semibold text-vgswhite">
                  {activeMeeting.meetingCode}
                </span>
                <Button
                  type="button"
                  variant="transparent"
                  size="xs"
                  icon={copied ? faCheck : faCopy}
                  onClick={onCopyCode}
                  className="text-xs text-vgswhite/70 hover:text-vgswhite"
                >
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default MeetingParticipantsDrawer;
