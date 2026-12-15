// src/components/events/EventFormModal.tsx
import { useState, useEffect, useCallback, useMemo, memo, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  faCalendarPlus,
  faEdit,
  faXmark,
  faUsers,
  faGlobe,
  faBriefcase,
  faSearch,
  faCheck,
  faTag,
  faCalendarDays,
  faClock,
  faAngleLeft,
  faArrowsRotate,
  faVideo,
  faHeadset,
  faCopy,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Input from "../common/Input";
import Image from "../common/Image";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import {
  formatDuration,
  toInputDateTime,
  toIsoDateTime,
  shortenName,
} from "../../utils/formatters";
import type {
  EventType,
  EventRecord,
  User,
  Id,
  MeetingSettings,
  EventInvitee,
} from "../../types";

// Un invitado llega como id suelto o como objeto; extrae siempre su id.
const inviteeToId = (i: EventInvitee): Id =>
  typeof i === "object" ? (i.user_id ?? i.id ?? "") : i;

// Same-day time helpers: "HH:mm" (24h) is stored, 12h is shown.
const pad2 = (n: number) => String(n).padStart(2, "0");
const minutesOf = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
const hhmmOf = (mins: number) => `${pad2(Math.floor(mins / 60))}:${pad2(mins % 60)}`;
const to12h = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${pad2(m)} ${h < 12 ? "AM" : "PM"}`;
};
const LAST_SLOT = 23 * 60 + 45; // 23:45, last 15-min slot of the day

interface EventFormData {
  title: string;
  description: string;
  event_type_id: Id | "";
  target_type: string;
  target_workgroup_id: Id | "";
  invitee_ids: Id[];
  start_time: string;
  end_time: string;
  has_meeting: boolean;
  meeting_type: string;
  meeting_settings: MeetingSettings;
  meeting_code: string;
}

/**
 * Sub-componente: Campos principales del evento
 */
interface EventFormFieldsProps {
  formData: EventFormData;
  onFieldChange: (field: keyof EventFormData, value: string) => void;
  types: EventType[];
  loadingTypes: boolean;
  durationLabel: string;
  endTimeOptions: string[];
}

const EventFormFields = memo(
  ({
    formData,
    onFieldChange,
    types,
    loadingTypes,
    durationLabel,
    endTimeOptions,
  }: EventFormFieldsProps) => {
    return (
      <fieldset className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Title */}
        <div className="md:col-span-2">
          <Input
            required
            type="text"
            label="Event title"
            icon={faCalendarPlus}
            value={formData.title}
            onChange={(e) => onFieldChange("title", e.target.value)}
            placeholder="e.g. Team training"
          />
        </div>

        {/* Event Type */}
        <div className="md:col-span-2">
          <Input
            required
            type="select"
            label="Event type"
            icon={faTag}
            value={formData.event_type_id}
            onChange={(e) => onFieldChange("event_type_id", e.target.value)}
            disabled={loadingTypes}
          >
            {loadingTypes ? (
              <option value="">Loading event types...</option>
            ) : (
              types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))
            )}
          </Input>
        </div>

        {/* Start date and time */}
        <Input
          required
          type="datetime-local"
          label="Start date and time"
          icon={faCalendarDays}
          value={formData.start_time}
          onChange={(e) => onFieldChange("start_time", e.target.value)}
        />

        {/* End time — same day, and only slots after the start are offered */}
        <div>
          <Input
            required
            type="select"
            label="End time"
            icon={faClock}
            value={formData.end_time}
            onChange={(e) => onFieldChange("end_time", e.target.value)}
          >
            {endTimeOptions.length === 0 ? (
              <option value="">Set a start time first</option>
            ) : (
              endTimeOptions.map((t) => (
                <option key={t} value={t}>
                  {to12h(t)}
                </option>
              ))
            )}
          </Input>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-vgsgray">
            <FontAwesomeIcon icon={faClock} className="text-[11px]" />
            {durationLabel ? `Duration ${durationLabel}` : "Ends the same day"}
          </p>
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label
            htmlFor="event-description"
            className="block mb-1.5 text-sm font-medium text-vgsblack cursor-pointer"
          >
            Description
          </label>
          <textarea
            id="event-description"
            name="description"
            value={formData.description}
            onChange={(e) => onFieldChange("description", e.target.value)}
            rows={3}
            className="block w-full transition-colors duration-200 outline-none focus:ring-2 appearance-none border border-vgsgray/50 bg-vgswhite focus:border-vgsgray focus:ring-vgsgray/20 rounded-lg p-3 text-sm text-vgsblack placeholder-vgsgray resize-none"
            placeholder="Agenda, meeting link or goals"
          />
        </div>
      </fieldset>
    );
  }
);

EventFormFields.displayName = "EventFormFields";

/**
 * Sub-componente: Selector de Audiencia y Destinatarios
 */
interface EventAudienceSelectorProps {
  targetType: string;
  onTargetTypeChange: (targetType: string) => void;
  inviteeIds: Id[];
  onToggleInvitee: (userId: Id) => void;
  onClearInvitees: () => void;
  availableUsers: User[];
  loadingUsers: boolean;
  userSearch: string;
  onUserSearchChange: (value: string) => void;
  totalParticipants?: number;
}

const EventAudienceSelector = memo(
  ({
    targetType,
    onTargetTypeChange,
    inviteeIds,
    onToggleInvitee,
    onClearInvitees,
    availableUsers,
    loadingUsers,
    userSearch,
    onUserSearchChange,
    totalParticipants,
  }: EventAudienceSelectorProps) => {
    const filteredUsers = availableUsers.filter((u) => {
      if (!userSearch.trim()) return true;
      const query = userSearch.toLowerCase();
      return (
        (u.nombre && u.nombre.toLowerCase().includes(query)) ||
        (u.cedula && String(u.cedula).includes(query))
      );
    });

    return (
      <section className="border-t pt-4 border-vgsgray/20">
        <header className="flex items-center gap-2 mb-3">
          <Badge variant="blue" icon={faUsers} size="md">
            Audience and participants
          </Badge>
        </header>

        {/* Audience Pill Selector */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { id: "all", label: "All", icon: faGlobe },
            { id: "workgroup", label: "My Group", icon: faBriefcase },
            { id: "users", label: "Specific", icon: faUsers },
          ].map((opt) => {
            const isSelected = targetType === opt.id;
            return (
              <Button
                key={opt.id}
                type="button"
                variant={isSelected ? "active" : "gray"}
                animation="shrink"
                icon={opt.icon}
                onClick={() => onTargetTypeChange(opt.id)}
                className={`py-2 px-2 text-xs font-semibold flex items-center justify-center gap-1.5 ${
                  isSelected ? "shadow-sm" : ""
                }`}
              >
                <span>{opt.label}</span>
              </Button>
            );
          })}
        </div>

        {(targetType === "all" || targetType === "workgroup") && (
          <div className="flex items-center justify-between rounded-xl border border-vgsgray/20 bg-vgsgray/5 p-3 text-xs text-vgsgray">
            <span className="flex items-center gap-2">
              <FontAwesomeIcon
                icon={targetType === "all" ? faGlobe : faBriefcase}
                className="text-vgsdarkblue"
              />
              <span>
                {targetType === "all"
                  ? "Everyone in the company is invited"
                  : "Everyone in the workgroup is invited"}
              </span>
            </span>
            {totalParticipants && (
              <span className="font-medium text-vgsblack">
                {totalParticipants} participants
              </span>
            )}
          </div>
        )}

        {/* Specific Users Picker */}
        {targetType === "users" && (
          <div className="border border-vgsgray/20 rounded-xl p-3.5 bg-vgsgray/5 space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="blue" size="xs" icon={faUsers}>
                Selected participants ({inviteeIds.length})
              </Badge>
              {inviteeIds.length > 0 && (
                <Button
                  variant="transparent"
                  animation="shrink"
                  onClick={onClearInvitees}
                  className="text-[11px] text-vgsred font-semibold p-0 hover:underline"
                >
                  Deselect all
                </Button>
              )}
            </div>

            <Input
              icon={faSearch}
              type="text"
              value={userSearch}
              onChange={(e) => onUserSearchChange(e.target.value)}
              placeholder="Search by name or ID"
              className="py-1.5 text-xs"
            />

            <div className="max-h-40 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
              {loadingUsers ? (
                <p className="text-xs text-vgsgray py-3 text-center">
                  Loading coworkers list...
                </p>
              ) : filteredUsers.length === 0 ? (
                <p className="text-xs text-vgsgray py-3 text-center">
                  No coworkers found
                </p>
              ) : (
                filteredUsers.map((u) => {
                  const isSelected = inviteeIds.includes(u.user_id);
                  return (
                    <div
                      key={u.user_id}
                      onClick={() => onToggleInvitee(u.user_id)}
                      className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors text-xs ${
                        isSelected
                          ? "bg-vgsdarkblue/10 border border-vgsdarkblue/30 font-semibold"
                          : "bg-vgswhite hover:bg-vgsgray/10 border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Image
                          src={api.getFileUrl(u.profile_picture, u.nombre)}
                          alt={u.nombre}
                          className="w-6 h-6 rounded-full object-cover shrink-0"
                        />
                        <span className="text-vgsblack">{shortenName(u.nombre)}</span>
                      </div>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                          isSelected
                            ? "bg-vgsdarkblue border-vgsdarkblue text-white"
                            : "border-vgsgray bg-white"
                        }`}
                      >
                        {isSelected && (
                          <FontAwesomeIcon
                            icon={faCheck}
                            className="text-[10px]"
                          />
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </section>
    );
  }
);

EventAudienceSelector.displayName = "EventAudienceSelector";

/**
 * Sub-componente: Configuración de Reunión Virtual / Videollamada
 */
interface EventMeetingConfigProps {
  hasMeeting: boolean;
  onHasMeetingChange: (value: boolean) => void;
  meetingType: string;
  onMeetingTypeChange: (type: string) => void;
  meetingSettings?: MeetingSettings | null;
  onMeetingSettingChange: (key: keyof MeetingSettings, value: boolean) => void;
  meetingCode?: string;
}

const EventMeetingConfig = memo(
  ({
    hasMeeting,
    onHasMeetingChange,
    meetingType,
    onMeetingTypeChange,
    meetingSettings,
    onMeetingSettingChange,
    meetingCode,
  }: EventMeetingConfigProps) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
      if (!meetingCode) return;
      navigator.clipboard.writeText(meetingCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    };

    return (
      <section className="border-t pt-4 border-vgsgray/20">
        <header className="flex items-center justify-between mb-3">
          <Badge variant="blue" icon={faVideo} size="md">
            Meeting
          </Badge>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={hasMeeting}
              onChange={(e) => onHasMeetingChange(e.target.checked)}
              className="w-4 h-4 accent-vgsred rounded cursor-pointer"
            />
            <span className="text-xs font-medium text-vgsblack">
              Enable a call for this event
            </span>
          </label>
        </header>

        {hasMeeting && (
          <div className="bg-vgsgray/5 border border-vgsgray/20 rounded-xl p-4 space-y-4">
            {meetingCode && (
              <div className="flex items-center justify-between p-3 bg-vgswhite rounded-lg border border-vgsgray/20">
                <div>
                  <span className="text-[11px] text-vgsgray block">
                    Meeting code
                  </span>
                  <span className="font-mono text-sm font-medium text-vgsdarkblue">
                    {meetingCode}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="gray"
                  size="xs"
                  animation="shrink"
                  icon={copied ? faCheck : faCopy}
                  onClick={handleCopy}
                  className="text-xs"
                >
                  {copied ? "Copied" : "Copy Code"}
                </Button>
              </div>
            )}

            {/* Room Type */}
            <div>
              <label className="block text-xs font-medium text-vgsblack mb-2">
                Room type
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    id: "video",
                    label: "Video call",
                    desc: "Camera and audio",
                    icon: faVideo,
                  },
                  {
                    id: "audio",
                    label: "Voice room",
                    desc: "Audio only",
                    icon: faHeadset,
                  },
                ].map((opt) => {
                  const isSelected = meetingType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onMeetingTypeChange(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-colors flex items-start gap-3 cursor-pointer ${
                        isSelected
                          ? "bg-vgsdarkblue/5 border-vgsdarkblue"
                          : "bg-vgswhite border-vgsgray/20 hover:border-vgsgray/50"
                      }`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? "bg-vgsdarkblue text-vgswhite"
                            : "bg-vgsgray/15 text-vgsgray"
                        }`}
                      >
                        <FontAwesomeIcon icon={opt.icon} className="text-sm" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-xs font-medium text-vgsblack block leading-snug">
                          {opt.label}
                        </span>
                        <span className="text-[11px] text-vgsgray block">
                          {opt.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Meeting Settings */}
            <div className="pt-2 border-t border-vgsgray/20 space-y-2">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={meetingSettings?.allow_screen_share ?? true}
                  onChange={(e) =>
                    onMeetingSettingChange(
                      "allow_screen_share",
                      e.target.checked
                    )
                  }
                  className="w-4 h-4 accent-vgsred rounded cursor-pointer"
                />
                <span className="text-xs font-medium text-vgsblack">
                  Allow participants to share screen
                </span>
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={meetingSettings?.mute_on_entry ?? false}
                  onChange={(e) =>
                    onMeetingSettingChange("mute_on_entry", e.target.checked)
                  }
                  className="w-4 h-4 accent-vgsred rounded cursor-pointer"
                />
                <span className="text-xs font-medium text-vgsblack">
                  Automatically mute microphones upon entry
                </span>
              </label>
            </div>
          </div>
        )}
      </section>
    );
  }
);

EventMeetingConfig.displayName = "EventMeetingConfig";

interface EventFormModalProps {
  token?: string | null;
  isOpen?: boolean;
  onClose: () => void;
  onSuccess?: (data?: unknown) => void;
  initialData?: EventRecord | null;
  activeGroupId?: Id | null;
  activeGroupName?: string;
}

const EventFormModal = ({
  token: propToken,
  isOpen = true,
  onClose,
  onSuccess,
  initialData = null,
  activeGroupId = null,
  activeGroupName = "",
}: EventFormModalProps) => {
  const { token: authToken, activeGroup } = useAuth();
  const token = propToken || authToken;
  const currentGroupId = activeGroupId || activeGroup?.id;
  const currentGroupName = activeGroupName || activeGroup?.name;

  const { addNotification } = useNotification();
  const isEditing = !!initialData?.id;

  const [loading, setLoading] = useState(false);
  const [types, setTypes] = useState<EventType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState("");
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [formData, setFormData] = useState<EventFormData>({
    title: "",
    description: "",
    event_type_id: "",
    target_type: "all",
    target_workgroup_id: currentGroupId || "",
    invitee_ids: [],
    start_time: "",
    end_time: "",
    has_meeting: false,
    meeting_type: "video",
    meeting_settings: {
      allow_screen_share: true,
      mute_on_entry: false,
    },
    meeting_code: "",
  });

  // End is a same-day time, so pair it with the start date to show the length.
  const durationLabel = useMemo(() => {
    if (!formData.start_time || !formData.end_time) return "";
    const datePart = formData.start_time.slice(0, 10);
    const minutes = Math.round(
      (new Date(`${datePart}T${formData.end_time}`).getTime() -
        new Date(formData.start_time).getTime()) /
        60000
    );
    return minutes > 0 ? formatDuration(minutes) : "";
  }, [formData.start_time, formData.end_time]);

  // End slots offered: every 15 min after the start, within the same day.
  // A legacy/off-grid end (editing) is kept so the select never shows blank.
  const endTimeOptions = useMemo(() => {
    const startPart = formData.start_time.slice(11, 16);
    if (!startPart) return [];
    const opts = [];
    for (let m = minutesOf(startPart) + 15; m <= LAST_SLOT; m += 15) {
      opts.push(hhmmOf(m));
    }
    if (formData.end_time && !opts.includes(formData.end_time)) {
      opts.unshift(formData.end_time);
    }
    return opts;
  }, [formData.start_time, formData.end_time]);

  const handleFieldChange = useCallback(
    (field: keyof EventFormData, value: string) => {
      setFormData((prev): EventFormData => {
        if (field === "start_time") {
          const next = { ...prev, start_time: value };
        const startPart = value.slice(11, 16);
        // Keep the end after the new start (default +1h), same day.
        if (
          startPart &&
          (!prev.end_time || minutesOf(prev.end_time) <= minutesOf(startPart))
        ) {
          next.end_time = hhmmOf(Math.min(minutesOf(startPart) + 60, LAST_SLOT));
        }
          return next;
        }
        return { ...prev, [field]: value } as EventFormData;
      });
    },
    []
  );

  const handleTargetTypeChange = useCallback((targetType: string) => {
    setFormData((prev) => ({ ...prev, target_type: targetType }));
  }, []);

  const handleHasMeetingChange = useCallback((hasMeeting: boolean) => {
    setFormData((prev) => ({ ...prev, has_meeting: hasMeeting }));
  }, []);

  const handleMeetingTypeChange = useCallback((meetingType: string) => {
    setFormData((prev) => ({ ...prev, meeting_type: meetingType }));
  }, []);

  const handleMeetingSettingChange = useCallback(
    (settingKey: keyof MeetingSettings, value: boolean) => {
      setFormData((prev) => ({
        ...prev,
        meeting_settings: {
          ...prev.meeting_settings,
          [settingKey]: value,
        },
      }));
    },
    []
  );

  const handleToggleInvitee = useCallback((userId: Id) => {
    setFormData((prev) => {
      const exists = prev.invitee_ids.includes(userId);
      return {
        ...prev,
        invitee_ids: exists
          ? prev.invitee_ids.filter((id) => id !== userId)
          : [...prev.invitee_ids, userId],
      };
    });
  }, []);

  const handleClearInvitees = useCallback(() => {
    setFormData((prev) => ({ ...prev, invitee_ids: [] }));
  }, []);

  useEffect(() => {
    if (!token || !isOpen) return;
    let isMounted = true;
    const fetchTypes = async () => {
      setLoadingTypes(true);
      try {
        const res = await api.getEventTypes(token);
        if (isMounted) {
          const list = res?.data || (Array.isArray(res) ? res : []);
          setTypes(list);
          if (list.length > 0 && !initialData?.event_type_id) {
            setFormData((prev) => ({ ...prev, event_type_id: list[0].id }));
          }
        }
      } catch (err) {
        console.error("Error loading event types:", err);
      } finally {
        if (isMounted) setLoadingTypes(false);
      }
    };
    fetchTypes();
    return () => { isMounted = false; };
  }, [token, isOpen, initialData]);

  useEffect(() => {
    if (!token || !isOpen || formData.target_type !== "users") return;
    let isMounted = true;
    const fetchUsers = async () => {
      setLoadingUsers(true);
      try {
        const res = await api.getUsers(token, { limit: 100, page: 1 });
        if (isMounted) {
          setAvailableUsers(res.users || []);
        }
      } catch (err) {
        console.error("Error loading users for event:", err);
      } finally {
        if (isMounted) setLoadingUsers(false);
      }
    };
    fetchUsers();
    return () => { isMounted = false; };
  }, [token, isOpen, formData.target_type]);

  useEffect(() => {
    if (initialData) {
      const hasMeetingInitial = Boolean(
        initialData.has_meeting ||
          (initialData.meeting_code && initialData.meeting_type !== "none")
      );
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        event_type_id: initialData.event_type_id || "",
        target_type: initialData.target_type || "all",
        target_workgroup_id: initialData.target_workgroup_id || currentGroupId || "",
        invitee_ids:
          initialData.invitee_ids ||
          initialData.invitees?.map(inviteeToId) ||
          initialData.participants?.map(inviteeToId) ||
          [],
        start_time: toInputDateTime(initialData.start_time),
        end_time: toInputDateTime(initialData.end_time).slice(11, 16),
        has_meeting: hasMeetingInitial,
        meeting_type:
          initialData.meeting_type && initialData.meeting_type !== "none"
            ? initialData.meeting_type
            : "video",
        meeting_settings: initialData.meeting_settings || {
          allow_screen_share: true,
          mute_on_entry: false,
        },
        meeting_code: initialData.meeting_code || "",
      });
    } else {
      const now = new Date();
      now.setMinutes(0, 0, 0);
      const start = new Date(now.getTime() + 3600000);
      const end = new Date(start.getTime() + 3600000);
      setFormData({
        title: "",
        description: "",
        event_type_id: types[0]?.id || "",
        target_type: "all",
        target_workgroup_id: currentGroupId || "",
        invitee_ids: [],
        start_time: toInputDateTime(start.toISOString()),
        end_time: toInputDateTime(end.toISOString()).slice(11, 16),
        has_meeting: false,
        meeting_type: "video",
        meeting_settings: {
          allow_screen_share: true,
          mute_on_entry: false,
        },
        meeting_code: "",
      });
    }
  }, [initialData, currentGroupId, types]);

  useEffect(() => {
    if (!token || !isOpen || !initialData?.id || initialData.target_type !== "users") return;
    let isMounted = true;
    const loadFullEvent = async () => {
      try {
        const res = await api.getEventById(token, initialData.id);
        if (isMounted && res?.data) {
          const detail = res.data;
          const ids =
            detail.invitee_ids ||
            detail.invitees?.map(inviteeToId) ||
            detail.participants?.map(inviteeToId) ||
            [];
          if (ids.length > 0) {
            setFormData((prev) => ({ ...prev, invitee_ids: ids }));
          }
        }
      } catch (err) {
        console.error("Error loading full event detail for editing:", err);
      }
    };
    loadFullEvent();
    return () => { isMounted = false; };
  }, [token, isOpen, initialData?.id, initialData?.target_type]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      addNotification("Validation", "Please enter an event title", "warning", true);
      return;
    }
    if (!formData.event_type_id) {
      addNotification("Validation", "You must select an event type", "warning", true);
      return;
    }
    if (!formData.start_time || !formData.end_time) {
      addNotification("Validation", "You must set the start and end times", "warning", true);
      return;
    }
    const startIso = toIsoDateTime(formData.start_time);
    // End shares the start date; only its time is entered.
    const endIso = toIsoDateTime(
      `${formData.start_time.slice(0, 10)}T${formData.end_time}`
    );
    if (!startIso || !endIso) {
      addNotification("Validation", "You must set valid start and end times", "warning", true);
      return;
    }
    if (new Date(endIso) <= new Date(startIso)) {
      addNotification("Validation", "End time must be after the start time", "warning", true);
      return;
    }
    if (formData.target_type === "users" && formData.invitee_ids.length === 0) {
      addNotification("Validation", "You must select at least one participant", "warning", true);
      return;
    }
    const payload: {
      title: string;
      description?: string;
      event_type_id: number;
      target_type: string;
      start_time: string;
      end_time: string;
      has_meeting: boolean;
      meeting_type: string;
      meeting_settings?: MeetingSettings;
      target_workgroup_id?: Id | null;
      invitee_ids?: Id[];
    } = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      event_type_id: Number(formData.event_type_id),
      target_type: formData.target_type,
      start_time: startIso,
      end_time: endIso,
      has_meeting: formData.has_meeting,
      meeting_type: formData.has_meeting ? formData.meeting_type : "none",
    };

    if (formData.has_meeting) {
      payload.meeting_settings = formData.meeting_settings;
    }

    if (formData.target_type === "workgroup") {
      // Editing keeps the event's own group, not the editor's active one.
      payload.target_workgroup_id =
        (isEditing && initialData.target_workgroup_id) || currentGroupId;
    } else if (formData.target_type === "users") {
      payload.invitee_ids = formData.invitee_ids;
    }
    setLoading(true);
    try {
      const res = isEditing
        ? await api.updateEvent(token, initialData.id, payload)
        : await api.createEvent(token, payload);
      addNotification("Success", isEditing ? "Event updated successfully" : "Event scheduled successfully", "success", true);
      if (onSuccess) onSuccess(res.data);
      onClose();
    } catch (err) {
      console.error("Error saving event:", err);
      addNotification("Error", (err as Error).message, "error", true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="event-form-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-100 flex items-center justify-center p-4 sm:p-6 pointer-events-none"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-vgsblack/60 backdrop-blur-sm pointer-events-auto"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 12 }}
            className="relative bg-vgswhite rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] w-full max-w-2xl overflow-hidden pointer-events-auto border border-vgsgray/20 flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <header className="p-6 bg-vgswhite flex items-center gap-4 border-b border-vgsgray/10">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-vgswhite ${
                  isEditing ? "bg-vgsdarkblue" : "bg-vgsred"
                }`}
              >
                <FontAwesomeIcon
                  icon={isEditing ? faEdit : faCalendarPlus}
                  className="text-xl"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold text-vgsblack leading-none truncate">
                  {isEditing ? "Edit event" : "Schedule event"}
                </h3>
                <p className="text-[11px] text-vgsgray mt-1 truncate">
                  Workspace: {currentGroupName || "General"}
                </p>
              </div>
              <Button
                type="button"
                variant="transparent"
                animation="shrink"
                icon={faXmark}
                onClick={onClose}
                className="text-vgsgray hover:text-vgsblack p-2 text-base"
                title="Close"
              />
            </header>

            <form
              onSubmit={handleSubmit}
              className="flex flex-col overflow-hidden"
            >
              <main className="p-6 space-y-6 overflow-y-auto custom-scrollbar">
                <EventFormFields
                  formData={formData}
                  onFieldChange={handleFieldChange}
                  types={types}
                  loadingTypes={loadingTypes}
                  durationLabel={durationLabel}
                  endTimeOptions={endTimeOptions}
                />

                <EventAudienceSelector
                  targetType={formData.target_type}
                  onTargetTypeChange={handleTargetTypeChange}
                  inviteeIds={formData.invitee_ids}
                  onToggleInvitee={handleToggleInvitee}
                  onClearInvitees={handleClearInvitees}
                  availableUsers={availableUsers}
                  loadingUsers={loadingUsers}
                  userSearch={userSearch}
                  onUserSearchChange={setUserSearch}
                  totalParticipants={initialData?.total_participants || initialData?.total_invited}
                />

                <EventMeetingConfig
                  hasMeeting={formData.has_meeting}
                  onHasMeetingChange={handleHasMeetingChange}
                  meetingType={formData.meeting_type}
                  onMeetingTypeChange={handleMeetingTypeChange}
                  meetingSettings={formData.meeting_settings}
                  onMeetingSettingChange={handleMeetingSettingChange}
                  meetingCode={formData.meeting_code}
                />
              </main>
              <footer className="p-6 bg-vgsgray/5 border-t border-vgsgray/20 flex flex-row-reverse gap-3">
                <Button type="submit" variant={isEditing ? "blue" : "red"} animation="shrink" icon={isEditing ? faArrowsRotate : faCalendarPlus} iconClassName={loading ? "animate-spin" : ""} className="px-8" disabled={loading}>
                  {loading ? "Saving..." : isEditing ? "Update event" : "Create event"}
                </Button>
                <Button type="button" variant="gray" animation="shrink" onClick={onClose} icon={faAngleLeft} className="px-6" disabled={loading}>
                  Cancel
                </Button>
              </footer>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EventFormModal;
