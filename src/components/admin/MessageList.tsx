// src/components/admin/MessageList.tsx
import type { Ref } from "react";
import { AnimatePresence } from "framer-motion";
import ChatMessageItem from "./ChatMessageItem";
import { MessagesSkeleton } from "./ChatSkeleton";
import type { MediaPreviewFile } from "../common/MediaMessage";
import type { ChatMessageRow, Id } from "../../types";

// Messages from the same sender within this gap are grouped into one cluster.
const GROUP_GAP_MS = 5 * 60 * 1000;

type DateInput = string | number | Date;

const sameDay = (a: DateInput, b: DateInput) =>
  new Date(a).toDateString() === new Date(b).toDateString();

const dateLabel = (iso: DateInput) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

interface MessageListProps {
  messages: ChatMessageRow[];
  isLoading?: boolean;
  currentUserId?: Id;
  onPreview: (file: MediaPreviewFile) => void;
  scrollRef?: Ref<HTMLDivElement>;
}

const MessageList = ({
  messages,
  isLoading = false,
  currentUserId,
  onPreview,
  scrollRef,
}: MessageListProps) => (
  <div
    aria-busy={isLoading}
    className="min-w-0 flex-1 overflow-y-auto overflow-x-hidden bg-vgsgray/5 p-4"
  >
    {isLoading ? (
      <MessagesSkeleton />
    ) : messages.length === 0 ? (
      <div className="flex h-full items-center justify-center py-12 text-center">
        <p className="text-xs font-medium text-vgsgray">
          No messages yet. Send a message to start the conversation.
        </p>
      </div>
    ) : (
      <AnimatePresence initial={false}>
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const next = messages[i + 1];
          const showDate = !prev || !sameDay(prev.created_at!, m.created_at!);
          const continuation =
            !showDate &&
            Number(prev.sender_id) === Number(m.sender_id) &&
            new Date(m.created_at!).getTime() -
              new Date(prev.created_at!).getTime() <
              GROUP_GAP_MS;
          // The last message of a cluster is the only one that shows its time.
          const showTime =
            !next ||
            Number(next.sender_id) !== Number(m.sender_id) ||
            !sameDay(next.created_at!, m.created_at!) ||
            new Date(next.created_at!).getTime() -
              new Date(m.created_at!).getTime() >=
              GROUP_GAP_MS;

          return (
            <div key={m.id}>
              {showDate && (
                <div className="my-3 flex items-center justify-center">
                  <span className="rounded-full border border-vgsgray/20 bg-vgswhite px-3 py-0.5 text-[11px] font-medium text-vgsblack/50 shadow-xs">
                    {dateLabel(m.created_at!)}
                  </span>
                </div>
              )}
              <ChatMessageItem
                message={m}
                currentUserId={currentUserId}
                onPreview={onPreview}
                continuation={continuation}
                showTime={showTime}
              />
            </div>
          );
        })}
      </AnimatePresence>
    )}
    <div ref={scrollRef} />
  </div>
);

export default MessageList;
