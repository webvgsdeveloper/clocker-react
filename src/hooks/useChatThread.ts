// src/hooks/useChatThread.ts
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../contexts/NotificationContext";
import { useDelayedFlag } from "./useDelayedFlag";
import type { ChatListFilters } from "../services/api";
import type { ChatContactRow, ChatMessageRow, Id, User } from "../types";

interface IncomingChatMessage extends ChatMessageRow {
  sender_name?: string;
}

const previewText = (msg: IncomingChatMessage): string => {
  if (msg.file_url) {
    if (msg.file_type?.startsWith("video/")) return "Video";
    if (msg.file_type?.startsWith("image/")) return "Photo";
    return `File: ${msg.file_name || "Attachment"}`;
  }
  return msg.message || "";
};

/** Manages chat thread state and actions; own sent messages are appended via socket echo. */
export const useChatThread = (
  token: string | null,
  currentUser: User | null | undefined,
  filters: ChatListFilters,
) => {
  const { socket, activeGroup } = useAuth();
  const groupId = activeGroup?.id;
  const { addNotification, updateMutedUsers } = useNotification();
  const queryClient = useQueryClient();

  const [selectedContact, setSelectedContact] =
    useState<ChatContactRow | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const selectedContactId: Id | undefined = selectedContact?.id;

  const invalidateContacts = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["chat", "contacts"] });
  }, [queryClient]);

  const {
    data: contactsData,
    isLoading: isLoadingContacts,
    isPlaceholderData,
  } = useQuery<ChatContactRow[]>({
    queryKey: ["chat", "contacts", groupId, filters],
    enabled: !!token,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[2] === groupId ? previous : undefined,
    queryFn: async () => {
      const res = await api.getChatList(token, filters);
      return res.contacts || [];
    },
  });
  const contacts = useMemo(() => contactsData ?? [], [contactsData]);
  const isRefilteringContacts = useDelayedFlag(isPlaceholderData);

  const { data: messagesData, isLoading: isLoadingMessages } = useQuery<
    ChatMessageRow[]
  >({
    queryKey: ["chat", "messages", groupId, selectedContactId],
    enabled: !!token && selectedContactId != null,
    queryFn: async () => {
      const res = await api.getMessages(token, selectedContactId as Id);
      return res.messages || [];
    },
  });
  const messages = useMemo(() => messagesData ?? [], [messagesData]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (contacts.length === 0) return;
    const mutedIds = contacts
      .filter((c) => c.is_muted === true)
      .map((c) => Number(c.id));
    updateMutedUsers(mutedIds);
  }, [contacts, updateMutedUsers]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleNewMessage = (msg: IncomingChatMessage) => {
      const currentUserId = Number(currentUser?.user_id);
      const msgSenderId = Number(msg.sender_id);
      const selectedId = Number(selectedContactId);
      const isFromSelected =
        selectedContactId != null &&
        (msgSenderId === selectedId || msgSenderId === currentUserId);

      if (isFromSelected) {
        queryClient.setQueryData<ChatMessageRow[]>(
          ["chat", "messages", groupId, selectedContactId],
          (prev) => [...(prev ?? []), msg],
        );
      } else if (msgSenderId !== currentUserId && msgSenderId !== 0) {
        addNotification(
          msg.sender_name || "New Message",
          previewText(msg),
          "chat",
          true,
          false,
          msg.sender_id,
        );
      }
      invalidateContacts();
    };
    socket.on("new_direct_message", handleNewMessage);
    return () => {
      socket.off("new_direct_message", handleNewMessage);
    };
  }, [
    socket,
    groupId,
    selectedContactId,
    currentUser,
    addNotification,
    invalidateContacts,
    queryClient,
  ]);

  const sendMessage = useCallback(
    async (text: string, file?: File | null) => {
      if (selectedContact?.id == null) return false;
      try {
        await api.sendChatMessage(token, selectedContact.id, text, file);
        return true;
      } catch (err) {
        addNotification(
          "Message not sent",
          (err as Error).message || "Please try again.",
          "error",
        );
        return false;
      }
    },
    [token, selectedContact, addNotification],
  );

  const toggleMute = useCallback(async () => {
    if (selectedContact?.id == null) return;
    const next = !selectedContact.is_muted;
    try {
      await api.toggleMuteChat(token, selectedContact.id, next);
      setSelectedContact((prev) => (prev ? { ...prev, is_muted: next } : prev));
      invalidateContacts();
    } catch (err) {
      console.error("[useChatThread] Error toggling mute:", err);
    }
  }, [token, selectedContact, invalidateContacts]);

  const deleteChat = useCallback(async () => {
    if (selectedContact?.id == null) return;
    try {
      await api.deleteChatConversation(token, selectedContact.id);
      setSelectedContact(null);
      invalidateContacts();
    } catch (err) {
      console.error("[useChatThread] Error deleting conversation:", err);
    }
  }, [token, selectedContact, invalidateContacts]);

  return {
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
  };
};
