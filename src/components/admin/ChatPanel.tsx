// src/components/admin/ChatPanel.tsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faComments, faTrash } from "@fortawesome/free-solid-svg-icons";
import { useCall } from "../../contexts/CallContext";
import ConfirmationBox from "../common/ConfirmationBox";
import MediaPreviewer from "../common/MediaPreviewer";
import { useChatThread } from "../../hooks/useChatThread";
import ContactListItem from "./ContactListItem";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import ChatComposer from "./ChatComposer";
import { ContactsSkeleton } from "./ChatSkeleton";
import { SkeletonSwap } from "../common/Skeleton";
import type { MediaPreviewFile } from "../common/MediaMessage";
import type { ChatListFilters } from "../../services/api";
import type { User } from "../../types";

interface PreviewState {
  isOpen: boolean;
  url: string;
  type?: string;
  name?: string;
}

const CLOSED_PREVIEW: PreviewState = { isOpen: false, url: "", type: "", name: "" };

interface ChatPanelProps {
  token: string | null;
  currentUser: User | null | undefined;
  filters: ChatListFilters;
}

const ChatPanel = ({ token, currentUser, filters }: ChatPanelProps) => {
  const { startCall } = useCall();
  const {
    contacts,
    isLoadingContacts,
    isRefilteringContacts,
    selectedContact,
    setSelectedContact,
    messages,
    isLoadingMessages,
    scrollRef,
    sendMessage,
    toggleMute,
    deleteChat,
  } = useChatThread(token, currentUser, filters);

  const [preview, setPreview] = useState<PreviewState>(CLOSED_PREVIEW);
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="flex h-[calc(100vh-300px)] min-h-125 w-full overflow-hidden rounded-xl border border-vgsgray/30 bg-vgswhite shadow-lg">
      <MediaPreviewer
        isOpen={preview.isOpen}
        onClose={() => setPreview(CLOSED_PREVIEW)}
        fileUrl={preview.url}
        fileType={preview.type}
        fileName={preview.name}
      />

      <aside
        className={`${selectedContact ? "hidden" : "flex"} w-full shrink-0 flex-col border-r border-vgsgray/20 bg-vgsgray/5 sm:flex sm:w-1/3`}
      >
        <div className="flex items-center justify-between border-b border-vgsgray/20 px-4 py-3">
          <span className="text-sm font-semibold text-vgsblack">Contacts</span>
          {!isLoadingContacts && (
            <span className="text-xs text-vgsgray tabular-nums">
              {contacts.length}
            </span>
          )}
        </div>
        <div className="flex-1 overflow-y-auto">
          <SkeletonSwap
            loading={isLoadingContacts || isRefilteringContacts}
            skeleton={<ContactsSkeleton instant={isRefilteringContacts} />}
          >
            {contacts.map((c) => (
              <ContactListItem
                key={c.id}
                contact={c}
                isSelected={selectedContact?.id === c.id}
                onClick={() => setSelectedContact(c)}
              />
            ))}
          </SkeletonSwap>
        </div>
      </aside>

      <main
        className={`${selectedContact ? "flex" : "hidden"} min-w-0 flex-1 flex-col bg-vgswhite sm:flex`}
      >
        <AnimatePresence mode="wait">
          {selectedContact ? (
            <motion.div
              key={selectedContact.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
              className="flex min-w-0 flex-1 flex-col overflow-hidden"
            >
              <ChatHeader
                contact={selectedContact}
                onBack={() => setSelectedContact(null)}
                onToggleMute={toggleMute}
                onDelete={() => setConfirmDelete(true)}
                onStartCall={(type) =>
                  startCall(
                    selectedContact.id ?? "",
                    selectedContact.name ?? "",
                    type,
                    selectedContact.profile_picture,
                  )
                }
              />
              <MessageList
                messages={messages}
                isLoading={isLoadingMessages}
                currentUserId={currentUser?.user_id}
                onPreview={(data: MediaPreviewFile) =>
                  setPreview({ isOpen: true, ...data })
                }
                scrollRef={scrollRef}
              />
              <ChatComposer onSend={sendMessage} />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-vgsgray/10 text-vgsgray">
                <FontAwesomeIcon icon={faComments} className="text-2xl" />
              </div>
              <div>
                <p className="font-medium text-vgsblack">
                  Select a conversation
                </p>
                <p className="mt-1 text-xs text-vgsgray">
                  Choose a contact to start chatting
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ConfirmationBox
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteChat();
          setConfirmDelete(false);
        }}
        variant="rec"
        icon={faTrash}
        confirmIcon={faTrash}
        title="Delete conversation?"
        description="This removes the conversation for you and can't be undone."
        confirmText="Delete"
        cancelText="Cancel"
      />
    </div>
  );
};

export default ChatPanel;
