// src/components/admin/ChatMessageItem.tsx
import { memo, type MouseEvent, type ReactNode } from "react";
import { motion } from "framer-motion";
import MediaMessage, { type MediaPreviewFile } from "../common/MediaMessage";
import { popIn } from "../common/animations";
import type { ChatMessageRow, Id } from "../../types";

// URL detection regex capturing groups for splitting
const URL_REGEX = /(https?:\/\/[^\s]+)/g;

/**
 * Parses message text and wraps URLs in secure, breakable anchor tags.
 */
const renderMessageContent = (text?: string, isMe?: boolean): ReactNode => {
  if (!text) return null;
  const parts = text.split(URL_REGEX);

  return parts.map((part, index) => {
    // Non-global regex test to ensure stateless evaluation
    if (/^https?:\/\/[^\s]+$/i.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className={`underline transition-opacity hover:opacity-80 break-all wrap-anywhere ${
            isMe
              ? "text-vgswhite font-medium underline"
              : "text-vgsdarkblue font-semibold hover:text-vgsred"
          }`}
          onClick={(e: MouseEvent) => e.stopPropagation()}
        >
          {part}
        </a>
      );
    }
    return part;
  });
};

interface ChatMessageItemProps {
  message: ChatMessageRow;
  currentUserId?: Id;
  onPreview: (file: MediaPreviewFile) => void;
  continuation?: boolean;
  showTime?: boolean;
}

const ChatMessageItem = memo(
  ({
    message,
    currentUserId,
    onPreview,
    continuation = false,
    showTime = true,
  }: ChatMessageItemProps) => {
    const isMe = Number(message.sender_id) === Number(currentUserId);
    const formattedTime = message.created_at
      ? new Date(message.created_at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "";

    return (
      <motion.article
        variants={popIn}
        initial="hidden"
        animate="visible"
        className={`flex ${isMe ? "justify-end" : "justify-start"} w-full min-w-0 ${
          continuation ? "mt-0.5" : "mt-3"
        }`}
      >
        <div
          className={`max-w-[85%] sm:max-w-[75%] min-w-0 px-3 py-2 rounded-2xl text-sm wrap-break-word ${
            isMe
              ? "bg-vgsdarkblue text-vgswhite"
              : "bg-vgswhite text-vgsblack border border-vgsgray/20"
          }`}
        >
          {message.file_url && (
            <MediaMessage
              fileUrl={message.file_url ?? undefined}
              fileType={message.file_type ?? undefined}
              fileName={message.file_name ?? undefined}
              onPreview={onPreview}
            />
          )}
          {message.message && (
            <p
              className={`${message.file_url ? "mt-2" : ""} leading-relaxed wrap-break-word`}
            >
              {renderMessageContent(message.message, isMe)}
            </p>
          )}
          {showTime && (
            <p
              className={`text-[10px] mt-1 text-right ${
                isMe ? "text-vgswhite/60" : "text-vgsgray"
              }`}
            >
              {formattedTime}
            </p>
          )}
        </div>
      </motion.article>
    );
  },
);

ChatMessageItem.displayName = "ChatMessageItem";

export default ChatMessageItem;
