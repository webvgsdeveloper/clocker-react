// src/components/dashboard/UserTimelineModal.tsx
import {
  useState,
  useEffect,
  useMemo,
  memo,
  type PointerEvent,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { endOfDay, isSameDay, isToday, startOfDay } from "date-fns";
import { motion, useDragControls } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faXmark,
  faClock,
  faHourglassHalf,
  faHistory,
  faCircleInfo,
  faCalendarDays,
  faFilter,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { HISTORY_STATUSES, STATUS_CONFIG } from "../layout/statusConfig";
import { formatDateTime, formatDuration } from "../../utils/formatters";
import StatusBadge from "../common/StatusBadge";
import DateRangePicker from "../common/DateRangePicker";
import IconButton from "../common/IconButton";
import Input from "../common/Input";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import { modalSidePanel } from "../common/animations";
import { SkeletonSwap } from "../common/Skeleton";
import { useDelayedFlag } from "../../hooks/useDelayedFlag";
import TimelineSkeleton from "./TimelineSkeleton";
import type { HistoryRecord } from "../../types";

type DateLike = string | number | Date | null | undefined;

interface TimelineUser {
  nombre?: string;
  cedula?: string;
  identification?: string;
  last_update?: string | Date | null;
  current_status?: string;
}

interface UserTimelineModalProps {
  user: TimelineUser;
  onClose: () => void;
  token: string | null;
  mode?: "admin" | "self";
}

const EMPTY_HISTORY: HistoryRecord[] = [];

const todayRange = (): [Date, Date] => {
  const now = new Date();
  return [now, now];
};

const parseSafeDate = (dateStr: DateLike): Date | null => {
  if (!dateStr) return null;
  if (dateStr instanceof Date) return isNaN(dateStr.getTime()) ? null : dateStr;

  const normalized = String(dateStr).trim().replace(" ", "T");
  const date = new Date(normalized);

  return isNaN(date.getTime()) ? null : date;
};

const safeFormatTime = (dateInput: DateLike): string => {
  const date = parseSafeDate(dateInput);
  if (!date) return "--:--";
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

const LiveTimer = ({ startTime }: { startTime: DateLike }) => {
  const [elapsed, setElapsed] = useState("0s");

  useEffect(() => {
    const start = parseSafeDate(startTime);

    if (!start) {
      setElapsed("0s");
      return;
    }

    const calculate = () => {
      const now = new Date();
      const diffMs = now.getTime() - start.getTime();

      if (diffMs <= 0) {
        setElapsed("0s");
        return;
      }

      const hours = Math.floor(diffMs / 3600000);
      const mins = Math.floor((diffMs % 3600000) / 60000);
      const secs = Math.floor((diffMs % 60000) / 1000);

      const parts: string[] = [];
      if (hours > 0) parts.push(`${hours}h`);
      if (mins > 0 || hours > 0) parts.push(`${mins}m`);
      parts.push(`${secs}s`);

      setElapsed(parts.join(" "));
    };

    calculate();
    const timer = setInterval(calculate, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  return <span>{elapsed}</span>;
};

const UserTimelineModal = ({
  user,
  onClose,
  token,
  mode = "admin",
}: UserTimelineModalProps) => {
  const { activeGroup } = useAuth();
  const [[startDate, endDate], setDateRange] = useState(todayRange);
  const [selectedStatus, setSelectedStatus] = useState("");
  const dragControls = useDragControls();

  const isSelf = mode === "self";
  const userIdentifier = user.cedula || user.identification;
  const startIso = startOfDay(startDate).toISOString();
  const endIso = endOfDay(endDate).toISOString();

  const {
    data: history = EMPTY_HISTORY,
    isLoading,
    isPlaceholderData,
    isError,
  } = useQuery({
    queryKey: [
      isSelf ? "my-history" : "user-timeline",
      activeGroup?.id,
      userIdentifier,
      startIso,
      endIso,
      selectedStatus,
    ],
    enabled: !!token,
    // The panel stays open while another user or group is picked.
    placeholderData: (previous: HistoryRecord[] | undefined, previousQuery) =>
      previousQuery?.queryKey[1] === activeGroup?.id &&
      previousQuery?.queryKey[2] === userIdentifier
        ? previous
        : undefined,
    queryFn: async () => {
      const status = selectedStatus || undefined;
      const period = {
        start_date: startIso,
        end_date: endIso,
        limit: 100,
        page: 1,
      };
      const response = isSelf
        ? await api.getMyHistory(token, { status, ...period })
        : await api.getHistory(token, {
            cedula: userIdentifier,
            estado: status,
            ...period,
          });
      return response.history ?? EMPTY_HISTORY;
    },
  });

  const isRefiltering = useDelayedFlag(isPlaceholderData);
  const showSkeleton = isLoading || isRefiltering;

  const currentStatusStartTime = useMemo(() => {
    const userDate = parseSafeDate(user.last_update);
    if (userDate) return userDate;

    // A filtered list may not start with the segment before the current one.
    return selectedStatus ? null : parseSafeDate(history[0]?.ended_at);
  }, [user.last_update, history, selectedStatus]);

  const startsToday = isToday(startDate);
  const showLive =
    startsToday &&
    (!selectedStatus || selectedStatus === user.current_status?.toLowerCase());
  const hasActiveFilters = !startsToday || !isToday(endDate) || !!selectedStatus;
  const formatMoment = isSameDay(startDate, endDate)
    ? safeFormatTime
    : formatDateTime;

  const resetFilters = () => {
    setDateRange(todayRange());
    setSelectedStatus("");
  };

  const emptyMessage = isError
    ? "History could not be loaded"
    : selectedStatus
      ? "No records match the selected filters"
      : "No records for this period";

  return (
    <motion.div
      variants={modalSidePanel}
      initial="initial"
      animate="animate"
      exit="exit"
      drag
      dragControls={dragControls}
      dragListener={false}
      dragMomentum={false}
      dragConstraints={{ left: -1000, right: 1000, top: -200, bottom: 800 }}
      dragElastic={0.1}
      className="fixed top-20 right-4 sm:right-10 z-90 w-[calc(100vw-2rem)] sm:w-100 bg-vgswhite rounded-xl shadow-2xl border border-vgsgray/30 overflow-hidden flex flex-col max-h-[80vh] min-h-[70vh]"
    >
      <header
        onPointerDown={(e: PointerEvent) => dragControls.start(e)}
        className="modal-header bg-vgsred p-4 flex justify-between items-center cursor-move text-white shrink-0 select-none"
      >
        <div className="flex items-center gap-3">
          <FontAwesomeIcon icon={faHistory} className="text-vgswhite" />
          <div>
            <h3 className="font-bold text-sm leading-none capitalize">
              {user.nombre}
            </h3>
            <p className="text-xs opacity-80 mt-1">
              {isSelf ? "My status history" : "Live status timeline"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close history"
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgswhite hover:bg-white/20 w-8 h-8 rounded-full transition-colors flex items-center justify-center pointer-events-auto"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
      </header>
      <div className="p-3 bg-gray-50 border-b border-vgsgray/30 flex flex-col gap-3 shrink-0">
        <div className="relative">
          <DateRangePicker
            label="Date Range"
            icon={faCalendarDays}
            startDate={startDate}
            endDate={endDate}
            onChange={([start, end]) =>
              setDateRange(start && end ? [start, end] : todayRange())
            }
          />
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="select"
            label="Status"
            icon={faFilter}
            animate
            containerClassName="flex-1"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {HISTORY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_CONFIG[status].label}
              </option>
            ))}
          </Input>
          <IconButton
            icon={faRotateLeft}
            label="Reset filters"
            onClick={resetFilters}
            disabled={!hasActiveFilters}
            className="disabled:pointer-events-none disabled:opacity-40"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5 no-scrollbar bg-white">
        <div className="relative">
          {(showLive || history.length > 0) && (
            <div className="absolute left-3.75 top-2 bottom-2 w-0.5 bg-gray-100 z-0"></div>
          )}
          {showLive && (
            <div className="relative mb-10 pl-10">
              <div
                className={`absolute left-0 top-1 w-8 h-8 rounded-full border-4 border-white shadow-md z-10 flex items-center justify-center ${STATUS_CONFIG[user.current_status ?? ""]?.classes || "bg-gray-400"}`}
              >
                <FontAwesomeIcon
                  icon={STATUS_CONFIG[user.current_status ?? ""]?.icon || faClock}
                  className="text-[10px]"
                />
              </div>

              <div className="flex flex-col">
                <div className="flex items-center justify-between">
                  <StatusBadge status={user.current_status} />
                  <span className="text-xs font-medium text-green-700 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                    Live
                  </span>
                </div>
                {currentStatusStartTime ? (
                  <div className="mt-2 rounded-lg p-3 border border-dotted border-vgsgray animate-in fade-in duration-300">
                    <div className="text-xs text-vgsblack flex items-center gap-2">
                      <FontAwesomeIcon
                        icon={faHourglassHalf}
                        className="text-green-600"
                      />
                      <span className="font-medium">Current time:</span>
                      <span className="font-bold text-vgsblack tabular-nums">
                        <LiveTimer startTime={currentStatusStartTime} />
                      </span>
                    </div>
                    <div className="text-xs text-vgsblack mt-1 flex items-center gap-1">
                      <span>Started at:</span>
                      <span className="font-bold">
                        {safeFormatTime(currentStatusStartTime)}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 p-3 text-xs text-vgsblack/60">
                    Waiting for session data
                  </div>
                )}
              </div>
            </div>
          )}
          <SkeletonSwap
            loading={showSkeleton}
            skeleton={
              <TimelineSkeleton count={history.length} instant={isRefiltering} />
            }
          >
            <ul className="space-y-8">
              {history.map((item, index) => {
                const normalizedStatus = item.status
                  ? item.status.toLowerCase()
                  : "default";
                const config =
                  STATUS_CONFIG[normalizedStatus] || STATUS_CONFIG.default;

                return (
                  <li
                    key={item.history_id || index}
                    className="relative pl-10"
                  >
                    <div
                      className={`absolute left-0 top-1 w-8 h-8 rounded-full border-2 border-white shadow-sm z-10 flex items-center justify-center ${config.classes}`}
                    >
                      <FontAwesomeIcon
                        icon={config.icon}
                        className="text-[10px]"
                      />
                    </div>

                    <div className="flex flex-col group">
                      <div className="flex items-center justify-between">
                        <StatusBadge status={item.status} />
                        <span className="text-xs font-medium text-vgsblack px-2 py-0.5 rounded group-hover:bg-vgsgray group-hover:text-white transition-colors tabular-nums">
                          {formatDuration(item.duration_minutes ?? null) || 0}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-vgsblack/70 tabular-nums">
                        <span className="flex items-center gap-1">
                          <span className="w-1 h-1 bg-vgsblack rounded-full"></span>
                          Start: {formatMoment(item.started_at)}
                        </span>
                        <span className="flex items-center gap-1">
                          <span className="w-1 h-1 bg-vgsblack rounded-full"></span>
                          End: {formatMoment(item.ended_at)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {history.length === 0 && (isError || !showLive) && (
              <div className="text-center py-10 flex flex-col items-center">
                <FontAwesomeIcon
                  icon={faCircleInfo}
                  className="text-2xl mb-2 text-vgsgray"
                />
                <p className="text-sm text-vgsblack/60">{emptyMessage}</p>
              </div>
            )}
          </SkeletonSwap>
        </div>
      </div>

      <footer className="p-3 bg-vgsred text-center shrink-0">
        <p className="text-xs text-vgswhite">
          VGS Office Hub System
        </p>
      </footer>
    </motion.div>
  );
};

export default memo(UserTimelineModal);
