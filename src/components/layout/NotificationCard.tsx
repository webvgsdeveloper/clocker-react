// src/components/layout/NotificationCard.tsx
import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import {
  faEllipsisVertical,
  faEnvelope,
  faEnvelopeOpen,
  faTrash,
  faCheck,
  faXmark,
  faBell,
  faComment,
  faCircleCheck,
  faTriangleExclamation,
  faCircleExclamation,
  faCalendarCheck,
  faCalendarDay,
} from "@fortawesome/free-solid-svg-icons";
import type { Id } from "../../types";
import Button from "../common/Button";

export interface NotificationItem {
  id: Id;
  type?: string;
  title?: ReactNode;
  message?: ReactNode;
  date: string | number | Date;
  read?: boolean;
  priority?: string;
  eventId?: Id;
}

// Type → icon and a quiet tinted chip. Colour only lives on the chip, never
// on the surfaces around it.
const TYPE_META: Record<string, { icon: IconProp; chip: string }> = {
  success: { icon: faCircleCheck, chip: "bg-green-500/10 text-green-600" },
  error: { icon: faCircleExclamation, chip: "bg-vgsred/10 text-vgsred" },
  warning: { icon: faTriangleExclamation, chip: "bg-amber-500/10 text-amber-600" },
  chat: { icon: faComment, chip: "bg-vgsdarkblue/10 text-vgsdarkblue" },
  event: { icon: faCalendarDay, chip: "bg-vgsdarkblue/10 text-vgsdarkblue" },
  attendance: { icon: faCalendarCheck, chip: "bg-vgsred/10 text-vgsred" },
  info: { icon: faBell, chip: "bg-vgsgray/20 text-vgsblack/60" },
};

const IMPORTANT_TYPES = new Set(["error", "warning", "attendance"]);
export const isImportant = (n: NotificationItem): boolean =>
  n.priority === "high" || (n.type ? IMPORTANT_TYPES.has(n.type) : false);

export const timeAgo = (date: string | number | Date): string => {
  const diff = Math.max(0, Date.now() - new Date(date).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}min ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

interface NotificationCardProps {
  notification: NotificationItem;
  onMarkRead: (id: Id) => void;
  onMarkUnread: (id: Id) => void;
  onDelete: (id: Id) => void;
  onSelect: (n: NotificationItem) => void;
  onAttendanceConfirm?: (eventId: Id | undefined, attended: boolean) => void;
  attendanceLoading?: boolean;
}

const NotificationCard = memo(
  ({
    notification,
    onMarkRead,
    onMarkUnread,
    onDelete,
    onSelect,
    onAttendanceConfirm,
    attendanceLoading,
  }: NotificationCardProps) => {
    const n = notification;
    const meta = TYPE_META[n.type ?? ""] || TYPE_META.info;
    const important = isImportant(n);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!menuOpen) return undefined;
      const onDocClick = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
          setMenuOpen(false);
        }
      };
      document.addEventListener("mousedown", onDocClick);
      return () => document.removeEventListener("mousedown", onDocClick);
    }, [menuOpen]);

    const runAndClose = (fn: () => void) => {
      fn();
      setMenuOpen(false);
    };

    return (
      <li
        className={`group relative flex gap-3 rounded-xl border p-3 transition-colors ${
          n.read
            ? "border-transparent bg-transparent hover:bg-vgsgray/10"
            : "border-vgsgray/15 bg-vgsgray/5 hover:bg-vgsgray/10"
        }`}
      >
        {/* Unread marker */}
        <span
          aria-hidden="true"
          className={`mt-2 h-2 w-2 shrink-0 rounded-full ${
            n.read ? "bg-transparent" : "bg-vgsred"
          }`}
        />

        {/* Type chip */}
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${meta.chip}`}
        >
          <FontAwesomeIcon icon={meta.icon} className="text-sm" />
        </span>

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onSelect(n)}
            className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue rounded-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <p
                className={`truncate text-sm ${
                  n.read
                    ? "font-medium text-vgsblack/80"
                    : "font-semibold text-vgsblack"
                }`}
              >
                {n.title}
              </p>
              <span className="shrink-0 text-[11px] text-vgsgray tabular-nums">
                {timeAgo(n.date)}
              </span>
            </div>
            {n.message && (
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-vgsblack/60">
                {n.message}
              </p>
            )}
          </button>

          {important && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-vgsred/10 px-1.5 py-0.5 text-[10px] font-medium text-vgsred">
              <FontAwesomeIcon icon={faTriangleExclamation} className="text-[9px]" />
              Important
            </span>
          )}

          {/* Attendance has inline actions */}
          {n.type === "attendance" && onAttendanceConfirm && (
            <div className="mt-2 flex gap-2">
              <Button
                variant="active"
                size="xs"
                icon={faCheck}
                disabled={attendanceLoading}
                onClick={() => onAttendanceConfirm(n.eventId, true)}
                className="flex-1"
              >
                {attendanceLoading ? "..." : "Yes"}
              </Button>
              <Button
                variant="gray"
                size="xs"
                icon={faXmark}
                disabled={attendanceLoading}
                onClick={() => onAttendanceConfirm(n.eventId, false)}
                className="flex-1"
              >
                {attendanceLoading ? "..." : "No"}
              </Button>
            </div>
          )}
        </div>

        {/* 3-dot context menu (not for synthetic attendance items) */}
        {n.type !== "attendance" && (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-label="Notification actions"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-vgsgray opacity-0 transition-colors hover:bg-vgsgray/20 hover:text-vgsblack focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue group-hover:opacity-100"
            >
              <FontAwesomeIcon icon={faEllipsisVertical} />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 top-8 z-10 w-44 overflow-hidden rounded-lg border border-vgsgray/20 bg-vgswhite py-1 shadow-lg"
              >
                {n.read ? (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAndClose(() => onMarkUnread(n.id))}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-vgsblack hover:bg-vgsgray/10"
                  >
                    <FontAwesomeIcon icon={faEnvelope} className="text-vgsgray" />
                    Mark as unread
                  </button>
                ) : (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => runAndClose(() => onMarkRead(n.id))}
                    className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-vgsblack hover:bg-vgsgray/10"
                  >
                    <FontAwesomeIcon icon={faEnvelopeOpen} className="text-vgsgray" />
                    Mark as read
                  </button>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => runAndClose(() => onDelete(n.id))}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-left text-xs text-vgsred hover:bg-vgsred/5"
                >
                  <FontAwesomeIcon icon={faTrash} />
                  Delete
                </button>
              </div>
            )}
          </div>
        )}
      </li>
    );
  },
);

NotificationCard.displayName = "NotificationCard";
export default NotificationCard;
