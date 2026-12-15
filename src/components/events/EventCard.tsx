// src/components/events/EventCard.jsx
import { memo } from "react";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClock,
  faUsers,
  faEye,
  faEdit,
  faTrash,
  faTag,
  faCrown,
  faGlobe,
  faBriefcase,
  faVideo,
  faHeadset,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Image from "../common/Image";
import api from "../../services/api";
import { fadeInUp } from "../common/animations";
import { formatDateTime, shortenName } from "../../utils/formatters";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { EventRecord, Id } from "../../types";

interface StatusBadgeMeta {
  label: string;
  variant: string;
}

const STATUS_BADGES: Record<string, StatusBadgeMeta> = {
  scheduled: { label: "Scheduled", variant: "blue" },
  in_progress: { label: "In progress", variant: "green" },
  completed: { label: "Completed", variant: "gray" },
  cancelled: { label: "Cancelled", variant: "red" },
};

const audienceMeta = (
  targetType?: string,
): { icon: IconProp; label: string } => {
  if (targetType === "all") return { icon: faGlobe, label: "General public" };
  if (targetType === "workgroup")
    return { icon: faBriefcase, label: "Workgroup" };
  return { icon: faUsers, label: "Selected users" };
};

interface EventCardProps {
  event: EventRecord;
  userId?: Id | null;
  isAdmin?: boolean;
  actionLoadingId?: Id | null;
  onDetails: (id: Id) => void;
  onJoin: (code: string) => void;
  onEdit: (event: EventRecord) => void;
  onDelete: (event: EventRecord) => void;
  onQuickAttendance: (eventId: Id, attended: boolean) => void;
}

// One event card: status, meta, attendance progress and management actions.
const EventCard = memo(
  ({
    event,
    userId,
    isAdmin,
    actionLoadingId,
    onDetails,
    onJoin,
    onEdit,
    onDelete,
    onQuickAttendance,
  }: EventCardProps) => {
    const statusInfo = STATUS_BADGES[event.status ?? ""] || {
      label: event.status || "Scheduled",
      variant: "blue",
    };

    const canManage =
      isAdmin ||
      Boolean(event.is_my_organized_event || event.am_i_organizer) ||
      Number(event.organizer_id) === Number(userId);

    const isPendingMyAttendance =
      event.my_attendance_status === "pending" && event.status === "completed";

    const totalInvited = Number(
      event.total_participants ?? event.total_invited ?? 0,
    );
    const totalAttended = Number(event.total_attended ?? 0);
    const attendancePercent =
      totalInvited > 0 ? Math.round((totalAttended / totalInvited) * 100) : 0;

    const isCurrentActionLoading = actionLoadingId === event.id;
    const hasMeeting = Boolean(
      event.has_meeting ||
        (event.meeting_code && event.meeting_type !== "none"),
    );
    const isOrganizer = Boolean(
      event.is_my_organized_event || event.am_i_organizer,
    );
    const audience = audienceMeta(event.target_type);

    return (
      <motion.article variants={fadeInUp} className="h-full">
        <div className="bg-vgswhite rounded-xl border border-vgsgray/20 hover:border-vgsdarkblue/30 shadow-xs transition-colors duration-200 overflow-hidden flex flex-col h-full">
          {/* Type & status */}
          <div className="px-5 pt-4 pb-2 flex justify-between items-center gap-2 border-b border-vgsgray/10">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Badge variant="blue" size="xs" icon={faTag}>
                {event.event_type_name || "Activity"}
              </Badge>
              {hasMeeting && (
                <Badge
                  variant={event.meeting_type === "audio" ? "green" : "blue"}
                  size="xs"
                  icon={event.meeting_type === "audio" ? faHeadset : faVideo}
                >
                  {event.meeting_type === "audio" ? "Voice" : "Meet"}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {event.status === "in_progress" && (
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              )}
              <Badge variant={statusInfo.variant} size="xs">
                {statusInfo.label}
              </Badge>
            </div>
          </div>

          {/* Body */}
          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h4 className="text-base font-semibold text-vgsdarkblue line-clamp-1 leading-snug">
                {event.title}
              </h4>
              {event.description && (
                <p className="text-xs text-vgsgray line-clamp-2 leading-relaxed">
                  {event.description}
                </p>
              )}
            </div>

            {/* Organizer & audience */}
            <div className="space-y-2 pt-2 border-t border-vgsgray/15 text-xs text-vgsgray">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <Image
                    src={api.getFileUrl(
                      event.organizer_profile_picture,
                      event.organizer_name,
                    )}
                    alt={event.organizer_name}
                    className="w-5 h-5 rounded-full object-cover shrink-0"
                  />
                  <span className="truncate text-vgsblack font-medium">
                    {shortenName(event.organizer_name)}
                  </span>
                </div>
                {isOrganizer && (
                  <Badge
                    variant="blue"
                    outline
                    size="xs"
                    icon={faCrown}
                    className="text-[10px]"
                  >
                    Organizer
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-vgsgray">
                  <FontAwesomeIcon
                    icon={audience.icon}
                    className="text-vgsdarkblue"
                  />
                  {audience.label}
                </span>
                <span className="font-semibold text-vgsblack">
                  {totalInvited} invited
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[11px] text-vgsgray pt-0.5">
                <FontAwesomeIcon icon={faClock} className="text-vgsred" />
                <span className="truncate">
                  {formatDateTime(event.start_time)}
                </span>
              </div>
            </div>

            {/* Attendance progress */}
            <div className="bg-vgsgray/5 rounded-lg p-3 border border-vgsgray/15 space-y-2">
              <div className="flex justify-between items-center text-[11px]">
                <span className="font-semibold text-vgsblack">
                  Attendance ({totalAttended}/{totalInvited})
                </span>
                <span className="font-mono text-vgsdarkblue font-semibold tabular-nums">
                  {attendancePercent}%
                </span>
              </div>

              <div className="w-full bg-vgsgray/20 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-green-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${attendancePercent}%` }}
                />
              </div>

              <div className="pt-1 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-vgsgray">
                  My attendance
                </span>

                {isPendingMyAttendance ? (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="green"
                      size="xs"
                      animation="grow"
                      disabled={isCurrentActionLoading}
                      onClick={() => onQuickAttendance(event.id, true)}
                    >
                      {isCurrentActionLoading ? "..." : "Attended"}
                    </Button>
                    <Button
                      variant="gray"
                      size="xs"
                      animation="shrink"
                      disabled={isCurrentActionLoading}
                      onClick={() => onQuickAttendance(event.id, false)}
                      className="hover:text-vgsred"
                    >
                      {isCurrentActionLoading ? "..." : "Did not attend"}
                    </Button>
                  </div>
                ) : (
                  <Badge
                    variant={
                      event.my_attendance_status === "attended"
                        ? "green"
                        : event.my_attendance_status === "absent"
                        ? "red"
                        : "gray"
                    }
                    size="xs"
                  >
                    {event.my_attendance_status === "attended"
                      ? "Attended"
                      : event.my_attendance_status === "absent"
                      ? "Absent"
                      : "Pending"}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="px-5 py-3 bg-vgsgray/5 border-t border-vgsgray/15 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Button
                variant="transparent"
                size="md"
                icon={faEye}
                animation="pop"
                onClick={() => onDetails(event.id)}
              >
                Details
              </Button>

              {hasMeeting && event.meeting_code && (
                <Button
                  variant="blue"
                  size="md"
                  animation="shrink"
                  icon={event.meeting_type === "audio" ? faHeadset : faVideo}
                  onClick={() => onJoin(event.meeting_code!)}
                >
                  Join
                </Button>
              )}
            </div>

            {canManage && (
              <div className="flex items-center gap-1">
                <Button
                  variant="gray"
                  size="md"
                  icon={faEdit}
                  animation="shrink"
                  onClick={() => onEdit(event)}
                  className="hover:text-vgsred"
                  title="Edit event"
                />
                <Button
                  variant="gray"
                  size="md"
                  icon={faTrash}
                  animation="shrink"
                  onClick={() => onDelete(event)}
                  className="hover:text-vgsred"
                  title="Delete event"
                />
              </div>
            )}
          </div>
        </div>
      </motion.article>
    );
  },
);

EventCard.displayName = "EventCard";

export default EventCard;
