import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import Toast from "../components/common/Toast";
import type { Id } from "../types";

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined,
);
export const useNotification = (): NotificationContextValue => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotification must be used within a NotificationProvider",
    );
  }
  return context;
};

const MAX_VISIBLE_TOASTS = 3;

// Persisted in localStorage; in-memory ids reset on reload until backend supplies stable ids.
const READ_KEY = "vgs_notif_read_ids";
const DELETED_KEY = "vgs_notif_deleted_ids";

export interface NotificationEntry {
  id: Id;
  title: string;
  message: string;
  type: string;
  date: Date;
  read?: boolean;
  streaming?: boolean;
}

export interface NotificationContextValue {
  notifications: NotificationEntry[];
  addNotification: (
    title: string,
    message: string,
    type?: string,
    isNew?: boolean,
    streaming?: boolean,
    senderId?: Id | null,
    customId?: Id | null,
  ) => Id | undefined;
  showToast: (title: string, message: string, type?: string) => void;
  showLoading: (loaderId: string, title: string, message: string) => void;
  hideLoading: (loaderId: string) => void;
  markAsRead: (id: Id) => void;
  markAsUnread: (id: Id) => void;
  markAllAsRead: () => void;
  removeNotification: (id: Id) => void;
  updateMutedUsers: (ids: number[]) => void;
}

const loadIdSet = (key: string): Set<Id> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(key) || "[]"));
  } catch {
    return new Set();
  }
};
const saveIdSet = (key: string, set: Set<Id>) =>
  localStorage.setItem(key, JSON.stringify([...set]));

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<NotificationEntry[]>([]);
  const [activeToasts, setActiveToasts] = useState<NotificationEntry[]>([]);
  const [mutedUserIds, setMutedUserIds] = useState<number[]>([]);
  const [readIds, setReadIds] = useState<Set<Id>>(() => loadIdSet(READ_KEY));
  const [deletedIds, setDeletedIds] = useState<Set<Id>>(() =>
    loadIdSet(DELETED_KEY),
  );
  const audioEnabled = useRef(false);
  const loadingTimeouts = useRef<Record<string, ReturnType<typeof setTimeout>>>(
    {},
  );

  useEffect(() => {
    const unlock = () => {
      audioEnabled.current = true;
      window.removeEventListener("click", unlock);
    };
    window.addEventListener("click", unlock);
    return () => window.removeEventListener("click", unlock);
  }, []);

  const mutedUserIdsRef = useRef(mutedUserIds);
  mutedUserIdsRef.current = mutedUserIds;

  const activeToastsRef = useRef(activeToasts);
  activeToastsRef.current = activeToasts;

  const notificationsRef = useRef(notifications);
  notificationsRef.current = notifications;

  const updateMutedUsers = useCallback((ids: number[]) => {
    setMutedUserIds(ids);
  }, []);

  const removeToast = useCallback((id: Id) => {
    setActiveToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback(
    (
      title: string,
      message: string,
      type: string = "info",
      isNew: boolean = true,
      streaming: boolean = false,
      senderId: Id | null = null,
      customId: Id | null = null,
    ): Id | undefined => {
      if (
        type === "chat" &&
        senderId &&
        mutedUserIdsRef.current.includes(Number(senderId))
      ) {
        return;
      }

      const id = customId || Date.now();

      if (
        type === "loading" &&
        activeToastsRef.current.some((t) => t.id === id)
      ) {
        return id;
      }

      const newNotif: NotificationEntry = {
        id,
        title,
        message,
        type,
        date: new Date(),
        read: false,
        streaming,
      };

      setNotifications((prev) => [newNotif, ...prev]);

      if (isNew) {
        // Sound, vibration, and system notification live here so Toast stays purely presentational.
        if (type !== "loading") {
          if (audioEnabled.current) {
            const audio = new Audio("sounds/noty.mp3");
            audio.play().catch(() => {});
          }

          if (typeof navigator.vibrate === "function") navigator.vibrate(60);

          if (document.hidden && Notification.permission === "granted") {
            const sysNotif = new Notification(title, { body: message });
            sysNotif.onclick = () => {
              window.focus();
              sysNotif.close();
            };
          }
        }

        setActiveToasts((prev) => {
          // Deduplicate active alerts and cap visible stack.
          const deduped =
            type === "loading"
              ? prev
              : prev.filter(
                  (t) =>
                    !(
                      t.title === title &&
                      t.message === message &&
                      t.type === type
                    ),
                );
          return [...deduped, newNotif].slice(-MAX_VISIBLE_TOASTS);
        });
      }
      return id;
    },
    [],
  );

  // One-off toast omitted from the notification list.
  const showToast = useCallback(
    (title: string, message: string, type: string = "success") => {
      setActiveToasts((prev) =>
        [
          ...prev,
          { id: `toast-${Date.now()}`, title, message, type, date: new Date() },
        ].slice(-MAX_VISIBLE_TOASTS),
      );
    },
    [],
  );

  const showLoading = useCallback(
    (loaderId: string, title: string, message: string) => {
      if (loadingTimeouts.current[loaderId]) return;

      loadingTimeouts.current[loaderId] = setTimeout(() => {
        addNotification(title, message, "loading", true, false, null, loaderId);
        delete loadingTimeouts.current[loaderId];
      }, 1000);
    },
    [addNotification],
  );

  const hideLoading = useCallback(
    (loaderId: string) => {
      if (loadingTimeouts.current[loaderId]) {
        clearTimeout(loadingTimeouts.current[loaderId]);
        delete loadingTimeouts.current[loaderId];
      }
      removeToast(loaderId);
    },
    [removeToast],
  );

  const markAsRead = useCallback((id: Id) => {
    setReadIds((prev) => {
      const next = new Set(prev).add(id);
      saveIdSet(READ_KEY, next);
      return next;
    });
  }, []);

  const markAsUnread = useCallback((id: Id) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      saveIdSet(READ_KEY, next);
      return next;
    });
  }, []);

  const markAllAsRead = useCallback(() => {
    setReadIds((prev) => {
      const next = new Set(prev);
      notificationsRef.current.forEach((n) => next.add(n.id));
      saveIdSet(READ_KEY, next);
      return next;
    });
  }, []);

  const removeNotification = useCallback((id: Id) => {
    setDeletedIds((prev) => {
      const next = new Set(prev).add(id);
      saveIdSet(DELETED_KEY, next);
      return next;
    });
  }, []);

  const visibleNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.type !== "loading" && !deletedIds.has(n.id))
        .map((n) => ({ ...n, read: n.read || readIds.has(n.id) })),
    [notifications, readIds, deletedIds],
  );

  const value = useMemo<NotificationContextValue>(
    () => ({
      notifications: visibleNotifications,
      addNotification,
      showToast,
      showLoading,
      hideLoading,
      markAsRead,
      markAsUnread,
      markAllAsRead,
      removeNotification,
      updateMutedUsers,
    }),
    [
      visibleNotifications,
      addNotification,
      showToast,
      showLoading,
      hideLoading,
      markAsRead,
      markAsUnread,
      markAllAsRead,
      removeNotification,
      updateMutedUsers,
    ],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="fixed top-3 right-3 z-9999 pointer-events-none flex flex-col items-end">
        {activeToasts.map((n) => (
          <div key={n.id} className="pointer-events-auto">
            <Toast
              {...n}
              streaming={n.streaming}
              onClose={() => removeToast(n.id)}
            />
          </div>
        ))}
      </div>
    </NotificationContext.Provider>
  );
};
