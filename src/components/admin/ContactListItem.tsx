// src/components/admin/ContactListItem.tsx
import { memo } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faVolumeMute } from "@fortawesome/free-solid-svg-icons";
import api from "../../services/api";
import Image from "../common/Image";
import { shortenName } from "../../utils/formatters";
import { STATUS_CONFIG } from "../layout/statusConfig";
import { listItemVariants } from "../common/animations";
import type { ChatContactRow } from "../../types";

// Presence dot reuses StatusBadge's color source so states stay consistent.
const statusDotClasses = (status?: string) => {
  let key = status ? status.trim().toLowerCase() : "offline";
  if (key === "meeting" || key === "team") key = "team_meeting";
  return (STATUS_CONFIG[key] || STATUS_CONFIG.default).classes;
};

const formatLastMessage = (msg?: string) => {
  if (!msg || msg === "No hay mensajes") return "No messages yet";
  if (msg === "Mensaje cifrado") return "Encrypted message";
  if (msg === "Archivo/Multimedia") return "Attachment/Media";
  return msg;
};

interface ContactListItemProps {
  contact: ChatContactRow;
  isSelected?: boolean;
  onClick: () => void;
}

const ContactListItem = memo(
  ({ contact, isSelected, onClick }: ContactListItemProps) => {
    const unread = (contact.unread_count ?? 0) > 0;
    return (
      <motion.button
        type="button"
        variants={listItemVariants}
        onClick={onClick}
        className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
          isSelected
            ? "border-r-2 border-vgsdarkblue bg-vgsdarkblue/5"
            : "border-r-2 border-transparent hover:bg-vgsgray/10"
        }`}
      >
        <div className="relative shrink-0">
          <Image
            src={api.getFileUrl(contact.profile_picture, contact.name)}
            alt={contact.name}
            className="h-10 w-10 rounded-full object-cover"
          />
          <span
            title={contact.user_status || "offline"}
            className={`absolute bottom-0 right-0 h-3 w-3 rounded-full ring-2 ring-vgswhite ${statusDotClasses(
              contact.user_status,
            )}`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p
              title={contact.name}
              className={`truncate text-sm capitalize ${
                unread
                  ? "font-semibold text-vgsblack"
                  : "font-medium text-vgsblack/80"
              }`}
            >
              {shortenName(contact.name)}
            </p>
            {contact.is_muted && (
              <FontAwesomeIcon
                icon={faVolumeMute}
                className="shrink-0 text-[10px] text-vgsgray"
              />
            )}
          </div>
          <p
            className={`truncate text-xs ${unread ? "text-vgsblack/60" : "text-vgsgray"}`}
          >
            {formatLastMessage(contact.last_message)}
          </p>
        </div>

        {unread && (
          <span className="shrink-0 rounded-full bg-vgsred px-2 py-0.5 text-[10px] font-semibold text-vgswhite tabular-nums">
            {contact.unread_count}
          </span>
        )}
      </motion.button>
    );
  },
);

ContactListItem.displayName = "ContactListItem";

export default ContactListItem;
