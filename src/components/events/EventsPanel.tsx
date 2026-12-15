// src/components/events/EventsPanel.jsx
import { useState, useEffect, useCallback, useMemo, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import {
  faCalendarPlus,
  faCalendarDays,
  faUsers,
  faRotateRight,
  faGlobe,
  faSearch,
  faVideo,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "../common/Button";
import Card from "../common/Card";
import Input from "../common/Input";
import SectionTitle from "../common/SectionTitle";
import Pagination from "../common/Pagination";
import ConfirmationBox from "../common/ConfirmationBox";
import EventFormModal from "./EventFormModal";
import EventDetailModal from "./EventDetailModal";
import EventCard from "./EventCard";
import PendingAttendanceBanner from "./PendingAttendanceBanner";
import JoinCodeModal from "./JoinCodeModal";
import { useAuth } from "../../contexts/AuthContext";
import { useEvents } from "../../contexts/EventsContext";
import { useMeeting } from "../../contexts/MeetingContext";
import { useNotification } from "../../contexts/NotificationContext";
import api from "../../services/api";
import {
  staggerContainer,
  fadeInUp,
  slideInLeft,
} from "../common/animations";
import type { EventRecord, Id } from "../../types";

interface PaginationState {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface EventsQuery {
  page?: number;
  limit?: number;
  scope?: string;
  status?: string;
  workgroup_id?: Id;
}

const containerVariants = staggerContainer(0.08, 0.1);

const EventsPanel = () => {
  const { user, token, activeGroup, isAdmin } = useAuth();
  const {
    pendingAttendances,
    confirmAttendance,
    eventsRefreshKey,
    userCanCreate,
    triggerRefresh,
  } = useEvents();
  const { joinMeeting } = useMeeting();
  const { addNotification } = useNotification();

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationState>({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  });

  // Filter states
  const [scope, setScope] = useState("all"); // 'all' or 'my_events'
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventRecord | null>(null);
  const [detailEventId, setDetailEventId] = useState<Id | null>(null);
  const [deleteEventTarget, setDeleteEventTarget] = useState<EventRecord | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [isJoinCodeModalOpen, setIsJoinCodeModalOpen] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState("");

  // Quick attendance action loading id
  const [actionLoadingId, setActionLoadingId] = useState<Id | null>(null);

  const fetchEvents = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const params: EventsQuery = {
        page: pagination.page,
        limit: pagination.limit,
      };

      if (scope === "my_events") params.scope = "my_events";
      if (statusFilter) params.status = statusFilter;
      if (activeGroup?.id) params.workgroup_id = activeGroup.id;

      const res = await api.getEvents(token, params);
      const list = Array.isArray(res.data) ? res.data : [];
      setEvents(list);
      const pg = res.pagination;
      if (pg) {
        setPagination((prev) => ({
          ...prev,
          total: pg.total || 0,
          totalPages: pg.totalPages || 1,
        }));
      }
    } catch (err) {
      console.error("Error fetching events:", err);
      addNotification("Error", (err as Error).message, "error");
    } finally {
      setLoading(false);
    }
  }, [
    token,
    pagination.page,
    pagination.limit,
    scope,
    statusFilter,
    activeGroup?.id,
    addNotification,
  ]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents, eventsRefreshKey]);

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const handleQuickAttendance = async (
    eventId: Id | undefined,
    attended: boolean,
  ) => {
    if (eventId == null) return;
    setActionLoadingId(eventId);
    try {
      await confirmAttendance(eventId, attended);
      fetchEvents();
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteEventTarget) return;
    setIsDeleting(true);
    try {
      await api.deleteEvent(token, deleteEventTarget.id);
      addNotification("Success", "Event deleted successfully", "success", true);
      setDeleteEventTarget(null);
      triggerRefresh();
      fetchEvents();
    } catch (err) {
      console.error("Error deleting event:", err);
      addNotification("Error", (err as Error).message, "error", true);
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const query = searchQuery.toLowerCase();
    return events.filter(
      (ev) =>
        (ev.title && ev.title.toLowerCase().includes(query)) ||
        (ev.event_type_name && ev.event_type_name.toLowerCase().includes(query)) ||
        (ev.organizer_name && ev.organizer_name.toLowerCase().includes(query)),
    );
  }, [events, searchQuery]);

  const handleJoinWithCode = (e?: FormEvent<HTMLFormElement>) => {
    if (e) e.preventDefault();
    const code = joinCodeInput.trim();
    if (!code) {
      addNotification("Validation", "Please enter a meeting code.", "warning", true);
      return;
    }
    setIsJoinCodeModalOpen(false);
    setJoinCodeInput("");
    joinMeeting(code);
  };

  const ScopeTab = ({
    value,
    icon,
    label,
  }: {
    value: string;
    icon: IconProp;
    label: string;
  }) => (
    <Button
      onClick={() => {
        setScope(value);
        setPagination((p) => ({ ...p, page: 1 }));
      }}
      variant="transparent"
      className={`relative px-3.5 py-1.5 rounded-md transition-colors flex items-center gap-2 text-xs font-semibold z-10 ${
        scope === value ? "text-vgsred" : "text-vgsgray hover:text-vgsblack"
      }`}
      title={label}
    >
      {scope === value && (
        <motion.div
          layoutId="eventsScopeTab"
          className="absolute inset-0 bg-vgswhite rounded-md shadow-sm"
          transition={{ type: "spring", duration: 0.5, bounce: 0.2 }}
        />
      )}
      <span className="relative z-20 flex items-center gap-1.5">
        <FontAwesomeIcon icon={icon} />
        <span>{label}</span>
      </span>
    </Button>
  );

  return (
    <motion.main
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6"
    >
      <AnimatePresence>
        {pendingAttendances.length > 0 && (
          <PendingAttendanceBanner
            pendingAttendances={pendingAttendances}
            actionLoadingId={actionLoadingId}
            onQuickAttendance={handleQuickAttendance}
          />
        )}
      </AnimatePresence>

      {/* Toolbar: title, scope, filters, actions */}
      <motion.header
        variants={slideInLeft}
        className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-vgswhite p-4 rounded-xl border border-vgsgray/20 shadow-xs"
      >
        <div className="flex items-center gap-2.5">
          <FontAwesomeIcon icon={faCalendarDays} className="text-vgsred" />
          <SectionTitle>Events &amp; activities</SectionTitle>
          <Button
            onClick={fetchEvents}
            variant="transparent"
            animation="pop"
            icon={faRotateRight}
            className="text-xs text-vgsgray hover:text-vgsdarkblue p-2"
            title="Refresh events"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex bg-vgsgray/10 p-1 rounded-lg border border-vgsgray/20 relative">
            <ScopeTab value="all" icon={faGlobe} label="All" />
            <ScopeTab value="my_events" icon={faUsers} label="My events" />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPagination((p) => ({ ...p, page: 1 }));
            }}
            className="px-3 py-2 text-xs bg-vgswhite text-vgsblack border border-vgsgray/30 rounded-lg outline-none font-medium focus:border-vgsdarkblue focus:ring-1 focus:ring-vgsdarkblue/20 cursor-pointer h-9"
          >
            <option value="">All statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <div className="w-44 sm:w-56">
            <Input
              icon={faSearch}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search event..."
              className="py-1 text-xs h-9"
            />
          </div>

          <Button
            variant="blue"
            size="md"
            icon={faVideo}
            animation="shrink"
            onClick={() => setIsJoinCodeModalOpen(true)}
            className="ml-auto lg:ml-0"
            title="Join a meeting or room with code"
          >
            Join
          </Button>

          {userCanCreate && (
            <Button
              variant="red"
              size="md"
              icon={faCalendarPlus}
              animation="shrink"
              onClick={() => {
                setEditingEvent(null);
                setIsFormOpen(true);
              }}
            >
              New
            </Button>
          )}
        </div>
      </motion.header>

      {/* Events grid */}
      <motion.section variants={fadeInUp} className="w-full">
        {loading ? (
          <div className="text-center py-20 text-vgsgray">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-vgsred mx-auto mb-3" />
            <p className="text-sm">Loading activities and events...</p>
          </div>
        ) : filteredEvents.length === 0 ? (
          <Card className="text-center py-16">
            <FontAwesomeIcon
              icon={faCalendarDays}
              className="text-vgsgray/40 text-5xl mb-3"
            />
            <h4 className="text-base font-semibold text-vgsblack mb-1">
              No events found
            </h4>
            <p className="text-xs text-vgsgray max-w-sm mx-auto mb-5">
              {scope === "my_events"
                ? "You have no scheduled events or active participations."
                : "No activities registered with the selected filters."}
            </p>
            {userCanCreate && (
              <Button
                variant="blue"
                icon={faCalendarPlus}
                animation="grow"
                onClick={() => {
                  setEditingEvent(null);
                  setIsFormOpen(true);
                }}
              >
                Schedule first event
              </Button>
            )}
          </Card>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {filteredEvents.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                userId={user?.user_id}
                isAdmin={isAdmin}
                actionLoadingId={actionLoadingId}
                onDetails={setDetailEventId}
                onJoin={joinMeeting}
                onEdit={(ev) => {
                  setEditingEvent(ev);
                  setIsFormOpen(true);
                }}
                onDelete={setDeleteEventTarget}
                onQuickAttendance={handleQuickAttendance}
              />
            ))}
          </motion.div>
        )}
      </motion.section>

      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={handlePageChange}
          totalRecords={pagination.total}
          currentCount={filteredEvents.length}
          unit="events"
        />
      )}

      <EventFormModal
        token={token}
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingEvent(null);
        }}
        onSuccess={() => {
          triggerRefresh();
          fetchEvents();
        }}
        initialData={editingEvent}
        activeGroupId={activeGroup?.id}
        activeGroupName={activeGroup?.name}
      />
      {detailEventId && (
        <EventDetailModal
          token={token}
          eventId={detailEventId}
          isOpen={!!detailEventId}
          onClose={() => setDetailEventId(null)}
          isAdminOrOrganizer={
            isAdmin ||
            events.find((e) => e.id === detailEventId)?.is_my_organized_event
          }
        />
      )}
      <ConfirmationBox
        isOpen={!!deleteEventTarget}
        onClose={() => setDeleteEventTarget(null)}
        onConfirm={handleDeleteConfirm}
        loading={isDeleting}
        title="Delete event"
        description={`Are you sure you want to delete the event "${deleteEventTarget?.title}"?`}
        confirmText="Yes, delete"
        cancelText="Cancel"
        variant="rec"
        icon={faCalendarDays}
      />
      <JoinCodeModal
        isOpen={isJoinCodeModalOpen}
        value={joinCodeInput}
        onChange={setJoinCodeInput}
        onClose={() => setIsJoinCodeModalOpen(false)}
        onSubmit={handleJoinWithCode}
      />
    </motion.main>
  );
};

export default EventsPanel;
