// src/components/admin/ChatHeader.tsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPhone,
  faVideo,
  faChevronDown,
  faChevronLeft,
  faVolumeMute,
  faVolumeUp,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../services/api";
import Image from "../common/Image";
import Button from "../common/Button";
import StatusBadge from "../common/StatusBadge";
import { shortenName } from "../../utils/formatters";
import type { ChatContactRow } from "../../types";

interface ChatHeaderProps {
  contact: ChatContactRow;
  onBack: () => void;
  onToggleMute: () => void;
  onDelete: () => void;
  onStartCall: (type: string) => void;
}

// Quiet chrome: the one accent on the chat screen is the send button, so every
// header control is a neutral ghost icon (trash tinted red only as a cue).
const ChatHeader = ({
  contact,
  onBack,
  onToggleMute,
  onDelete,
  onStartCall,
}: ChatHeaderProps) => {
  const [showCallMenu, setShowCallMenu] = useState(false);

  return (
    <header className="flex items-center justify-between gap-2 border-b border-vgsgray/40 bg-vgswhite px-3 py-2">
      <div className="flex min-w-0 items-center gap-3">
        <Button
          onClick={onBack}
          variant="transparent"
          icon={faChevronLeft}
          className="px-2 text-vgsblack/70 sm:hidden"
          aria-label="Back to contacts"
        />
        <Image
          src={api.getFileUrl(contact.profile_picture, contact.name)}
          alt={contact.name}
          className="h-9 w-9 shrink-0 rounded-full object-cover"
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p
            title={contact.name}
            className="truncate font-semibold capitalize leading-tight text-vgsblack"
          >
            {shortenName(contact.name)}
          </p>
          <StatusBadge status={contact.user_status} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <div className="relative">
          <Button
            onClick={() => setShowCallMenu((v) => !v)}
            variant="transparent"
            className="gap-1 px-2 text-vgsblack/70"
            aria-label="Start a call"
          >
            <FontAwesomeIcon icon={faPhone} />
            <FontAwesomeIcon icon={faChevronDown} className="text-[10px]" />
          </Button>
          <AnimatePresence>
            {showCallMenu && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="absolute right-0 z-50 mt-1 w-44 overflow-hidden rounded-xl border border-vgsgray/40 bg-white shadow-lg"
              >
                <Button
                  onClick={() => {
                    onStartCall("audio");
                    setShowCallMenu(false);
                  }}
                  icon={faPhone}
                  variant="white"
                  className="w-full justify-start rounded-none! text-sm"
                >
                  Voice call
                </Button>
                <Button
                  onClick={() => {
                    onStartCall("video");
                    setShowCallMenu(false);
                  }}
                  icon={faVideo}
                  variant="white"
                  className="w-full justify-start rounded-none! text-sm"
                >
                  Video call
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <Button
          variant="transparent"
          icon={contact.is_muted ? faVolumeMute : faVolumeUp}
          onClick={onToggleMute}
          className="px-2 text-vgsblack/70"
          aria-label={contact.is_muted ? "Unmute conversation" : "Mute conversation"}
        />
        <Button
          variant="transparent"
          icon={faTrash}
          onClick={onDelete}
          className="px-2 text-vgsred"
          aria-label="Delete conversation"
        />
      </div>
    </header>
  );
};

export default ChatHeader;
