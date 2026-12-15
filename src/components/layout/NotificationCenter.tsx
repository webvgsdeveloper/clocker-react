// src/components/layout/NotificationCenter.tsx
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type UIEvent,
} from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faXmark,
  faGear,
  faMagnifyingGlass,
  faInbox,
  faCheckDouble,
  faTriangleExclamation,
  faDesktop,
  faBellSlash,
} from "@fortawesome/free-solid-svg-icons";
import type { Id } from "../../types";
import Button from "../common/Button";
import NotificationCard, {
  isImportant,
  type NotificationItem,
} from "./NotificationCard";
import { useNotification } from "../../contexts/NotificationContext";
import { useEvents } from "../../contexts/EventsContext";

type FilterId = "all" | "unread" | "read" | "important";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All" },
  { id: "unread", label: "Unread" },
  { id: "read", label: "Read" },
  { id: "important", label: "Important" },
];

const PAGE_SIZE = 20;
const canUseSystemNotifications = typeof Notification !== "undefined";

const startOfDay = (value: string | number | Date): number => {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

// Which temporal bucket a date belongs to, newest first.
const bucketOf = (date: string | number | Date): string => {
  const today = startOfDay(Date.now());
  const day = 86400000;
  const ts = new Date(date).getTime();
  if (ts >= today) return "Today";
  if (ts >= today - day) return "Yesterday";
  if (ts >= today - 6 * day) return "This week";
  return "Earlier";
};
const BUCKET_ORDER = ["Today", "Yesterday", "This week", "Earlier"];

interface NotificationCenterProps {
  isOpen?: boolean;
  onClose: () => void;
  loading?: boolean;
  error?: unknown;
}

const NotificationCenter = ({
  isOpen,
  onClose,
  loading = false,
  error = null,
}: NotificationCenterProps) => {
  const {
    notifications,
    markAsRead,
    markAsUnread,
    markAllAsRead,
    removeNotification,
    showToast,
  } = useNotification();
  const { pendingAttendances, confirmAttendance } = useEvents();
  const reduceMotion = useReducedMotion();

  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [attendanceLoadingId, setAttendanceLoadingId] = useState<Id | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    canUseSystemNotifications ? Notification.permission : "denied",
  );

  const closeRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Attendance confirmations are surfaced as high-priority, actionable items.
  const attendanceItems = useMemo<NotificationItem[]>(
    () =>
      (pendingAttendances || []).map((ev) => {
        const eventId = ev.id || ev.event_id;
        return {
          id: `att-${eventId}`,
          eventId,
          type: "attendance",
          priority: "high",
          read: false,
          title: ev.title || "Event confirmation",
          message: `Did you attend this ${
            ev.event_type || ev.event_type_name || "event"
          }?`,
          date: ev.end_time || ev.start_time || new Date(),
        };
      }),
    [pendingAttendances],
  );

  const allItems = useMemo<NotificationItem[]>(() => {
    const merged: NotificationItem[] = [...attendanceItems, ...notifications];
    return merged.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  }, [attendanceItems, notifications]);

  const counts = useMemo<Record<FilterId, number>>(
    () => ({
      all: allItems.length,
      unread: allItems.filter((n) => !n.read).length,
      read: allItems.filter((n) => n.read).length,
      important: allItems.filter(isImportant).length,
    }),
    [allItems],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems.filter((n) => {
      if (filter === "unread" && n.read) return false;
      if (filter === "read" && !n.read) return false;
      if (filter === "important" && !isImportant(n)) return false;
      if (q) {
        const hay = `${n.title} ${n.message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allItems, filter, query]);

  const paged = filtered.slice(0, visibleCount);
  const hasMore = filtered.length > paged.length;

  // Group the page into temporal buckets, preserving newest-first order.
  const groups = useMemo(() => {
    const map = new Map<string, NotificationItem[]>();
    paged.forEach((n) => {
      const bucket = bucketOf(n.date);
      if (!map.has(bucket)) map.set(bucket, []);
      map.get(bucket)!.push(n);
    });
    return BUCKET_ORDER.filter((b) => map.has(b)).map((b) => ({
      label: b,
      items: map.get(b)!,
    }));
  }, [paged]);

  // Reset paging whenever the result set changes.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [filter, query]);

  // Close on Escape, focus the panel on open, restore focus on close.
  useEffect(() => {
    if (!isOpen) return undefined;
    const previouslyFocused = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [isOpen, onClose]);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (hasMore && el.scrollHeight - el.scrollTop - el.clientHeight < 200) {
      setVisibleCount((c) => c + PAGE_SIZE);
    }
  };

  const handleSelect = (n: NotificationItem) => {
    if (!n.read && n.type !== "attendance") markAsRead(n.id);
    // Navigation hook: notifications carry no target yet; wire onNavigate here
    // once the API provides a destination.
  };

  const handleDelete = (id: Id) => {
    removeNotification(id);
    showToast("Removed", "Notification deleted", "info");
  };

  const handleMarkAll = () => {
    markAllAsRead();
    showToast("Done", "All notifications marked as read", "success");
  };

  const handleAttendance = async (
    eventId: Id | undefined,
    attended: boolean,
  ) => {
    if (eventId == null) return;
    setAttendanceLoadingId(eventId);
    try {
      await confirmAttendance(eventId, attended);
    } finally {
      setAttendanceLoadingId(null);
    }
  };

  const enableDesktop = () => {
    Notification.requestPermission().then(setPermission);
  };

  const panelMotion: HTMLMotionProps<"aside"> = reduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { x: "100%" },
        animate: { x: 0 },
        exit: { x: "100%" },
        transition: { type: "spring", damping: 30, stiffness: 300 },
      };

  const renderBody = () => {
    if (loading) {
      return (
        <ul className="space-y-2 p-4" aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="flex gap-3 rounded-xl p-3">
              <div className="h-9 w-9 shrink-0 animate-pulse rounded-lg bg-vgsgray/20" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 w-2/3 animate-pulse rounded bg-vgsgray/20" />
                <div className="h-3 w-full animate-pulse rounded bg-vgsgray/15" />
              </div>
            </li>
          ))}
        </ul>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <FontAwesomeIcon
            icon={faTriangleExclamation}
            className="text-3xl text-vgsred/70"
          />
          <p className="text-sm text-vgsblack">Couldn't load notifications</p>
          <p className="text-xs text-vgsgray">{String(error)}</p>
        </div>
      );
    }

    if (allItems.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <FontAwesomeIcon icon={faInbox} className="text-4xl text-vgsgray/60" />
          <p className="text-sm font-medium text-vgsblack">You're all caught up</p>
          <p className="text-xs text-vgsgray">New notifications will show here</p>
        </div>
      );
    }

    if (filtered.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <FontAwesomeIcon
            icon={query ? faMagnifyingGlass : faBellSlash}
            className="text-3xl text-vgsgray/60"
          />
          <p className="text-sm text-vgsblack">
            {query ? "No matches found" : "Nothing in this filter"}
          </p>
          {query && <p className="text-xs text-vgsgray">Try a different search</p>}
        </div>
      );
    }

    return (
      <div className="space-y-4 p-3">
        {groups.map((group) => (
          <section key={group.label}>
            <h4 className="mb-1.5 px-1 text-xs font-medium text-vgsgray">
              {group.label}
            </h4>
            <ul className="space-y-1">
              {group.items.map((n) => (
                <NotificationCard
                  key={n.id}
                  notification={n}
                  onMarkRead={markAsRead}
                  onMarkUnread={markAsUnread}
                  onDelete={handleDelete}
                  onSelect={handleSelect}
                  onAttendanceConfirm={handleAttendance}
                  attendanceLoading={attendanceLoadingId === n.eventId}
                />
              ))}
            </ul>
          </section>
        ))}
        {hasMore && (
          <p className="py-2 text-center text-xs text-vgsgray">Loading more...</p>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="notif-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-100"
        >
          {/* Overlay */}
          <div
            onClick={onClose}
            aria-hidden="true"
            className="absolute inset-0 bg-vgsblack/40"
          />

          {/* Panel */}
          <motion.aside
            {...panelMotion}
            role="dialog"
            aria-modal="true"
            aria-label="Notifications"
            className="absolute inset-y-0 right-0 flex w-full flex-col bg-vgswhite shadow-2xl sm:max-w-md sm:rounded-l-2xl"
          >
            {/* Header */}
            <header className="shrink-0 border-b border-vgsgray/15 px-4 pt-4 pb-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-vgsblack">
                    Notifications
                  </h3>
                  {counts.unread > 0 && (
                    <span
                      aria-live="polite"
                      className="rounded-full bg-vgsred px-1.5 py-0.5 text-[11px] font-medium text-vgswhite tabular-nums"
                    >
                      {counts.unread}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Mark all as read"
                    title="Mark all as read"
                    onClick={handleMarkAll}
                    disabled={counts.unread === 0}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-vgsgray transition-colors hover:bg-vgsgray/15 hover:text-vgsblack focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue disabled:opacity-40"
                  >
                    <FontAwesomeIcon icon={faCheckDouble} />
                  </button>
                  <button
                    type="button"
                    aria-label="Notification settings"
                    aria-expanded={settingsOpen}
                    onClick={() => setSettingsOpen((v) => !v)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-vgsgray transition-colors hover:bg-vgsgray/15 hover:text-vgsblack focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue"
                  >
                    <FontAwesomeIcon icon={faGear} />
                  </button>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Close notifications"
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-vgsgray transition-colors hover:bg-vgsgray/15 hover:text-vgsblack focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue"
                  >
                    <FontAwesomeIcon icon={faXmark} />
                  </button>
                </div>
              </div>

              {settingsOpen && (
                <div className="mt-3 rounded-lg border border-vgsgray/15 bg-vgsgray/5 p-3">
                  {canUseSystemNotifications && permission === "default" ? (
                    <Button
                      variant="gray"
                      size="xs"
                      icon={faDesktop}
                      onClick={enableDesktop}
                      className="w-full justify-center"
                    >
                      Enable desktop notifications
                    </Button>
                  ) : (
                    <p className="text-xs text-vgsgray">
                      Desktop notifications{" "}
                      {permission === "granted" ? "enabled" : "unavailable"}
                    </p>
                  )}
                </div>
              )}

              {/* Search */}
              <div className="relative mt-3">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-vgsgray"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setQuery(e.target.value)
                  }
                  placeholder="Search notifications"
                  aria-label="Search notifications"
                  className="w-full rounded-lg border border-vgsgray/30 bg-vgswhite py-2 pl-9 pr-3 text-sm text-vgsblack outline-none transition-colors placeholder-vgsgray focus:border-vgsgray focus:ring-2 focus:ring-vgsgray/20"
                />
              </div>

              {/* Filters */}
              <div
                role="tablist"
                aria-label="Filter notifications"
                className="mt-3 flex gap-1"
              >
                {FILTERS.map((f) => {
                  const active = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(f.id)}
                      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue ${
                        active
                          ? "bg-vgsdarkblue text-vgswhite"
                          : "text-vgsblack/60 hover:bg-vgsgray/15 hover:text-vgsblack"
                      }`}
                    >
                      {f.label}
                      {counts[f.id] > 0 && (
                        <span
                          className={`tabular-nums ${
                            active ? "text-vgswhite/80" : "text-vgsgray"
                          }`}
                        >
                          {counts[f.id]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </header>

            {/* List */}
            <div
              ref={listRef}
              onScroll={handleScroll}
              className="no-scrollbar flex-1 overflow-y-auto overscroll-contain"
            >
              {renderBody()}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationCenter;
