// src/components/layout/statusConfig.ts
import {
  faLaptop,
  faMugSaucer,
  faUtensils,
  faPersonRunning,
  faPlugCircleXmark,
  faQuestionCircle,
  faVideo,
  faArrowsDownToPeople,
  faDumbbell,
  faUserSlash,
} from "@fortawesome/free-solid-svg-icons";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";

export interface StatusConfirm {
  description: string;
  action: string;
}

export interface StatusEntry {
  classes: string;
  label: string;
  icon: IconProp;
  description: string;
  confirm?: StatusConfirm;
}

// `confirm` holds the copy of the confirmation dialog shown before switching
// to a status, so nobody changes it by mistake.
export const STATUS_CONFIG: Record<string, StatusEntry> = {
  online: {
    classes: "bg-green-500 text-vgswhite border-green-600",
    label: "Online",
    icon: faLaptop,
    description: "You are available and active.",
    confirm: { description: "You will show as available.", action: "Go online" },
  },
  break: {
    classes: "bg-yellow-500 text-vgswhite border-yellow-600",
    label: "Break",
    icon: faMugSaucer,
    description: "You are on a short break.",
    confirm: {
      description: "You will show as on a break. Please return within 10 minutes.",
      action: "Start break",
    },
  },
  lunch: {
    classes: "bg-orange-500 text-vgswhite border-orange-600",
    label: "Lunch",
    icon: faUtensils,
    description: "You are on your lunch break.",
    confirm: { description: "You will show as at lunch.", action: "Start lunch" },
  },
  brb: {
    classes: "bg-purple-500 text-vgswhite border-purple-600",
    label: "BRB",
    icon: faPersonRunning,
    description: "You will be back soon.",
    confirm: {
      description: "You will show as “Be Right Back”.",
      action: "Be right back",
    },
  },
  /*bathroom: {
    classes: "bg-indigo-400 text-white border-indigo-500",
    label: "Bathroom",
    icon: faToilet,
    description: "You are in the bathroom.",
  },*/
  rec: {
    classes: "bg-vgsred text-vgswhite border-vgsred",
    label: "Recording",
    icon: faVideo,
    description: "You are recording content.",
    confirm: {
      description: "Reserved for marketing recordings.",
      action: "Start recording",
    },
  },
  coaching: {
    classes: "bg-pink-500 text-vgswhite border-pink-600",
    label: "Coaching",
    icon: faDumbbell,
    description: "You are in a coaching session.",
    confirm: {
      description: "You will show as in a coaching session.",
      action: "Start coaching",
    },
  },
  team_meeting: {
    classes: "bg-cyan-600 text-vgswhite border-cyan-700",
    label: "Meeting",
    icon: faArrowsDownToPeople,
    description: "You are in a team meeting.",
    confirm: { description: "You will show as in a meeting.", action: "Join meeting" },
  },
  offline: {
    classes: "bg-vgsgray text-vgswhite border-vgsgray",
    label: "Offline",
    icon: faPlugCircleXmark,
    description: "You are disconnected.",
  },
  away: {
    classes: "bg-vgsblack text-vgswhite border-vgsblack",
    label: "Away",
    icon: faUserSlash,
    description: "You are away from your desk.",
    confirm: {
      description: "You will show as away.",
      action: "Set away",
    },
  },
  default: {
    classes: "bg-blue-500 text-vgswhite border-blue-600",
    label: "Disconnected",
    icon: faQuestionCircle,
    description: "Status not recognized.",
  },
};

export const getStatusConfig = (status?: string | null): StatusEntry =>
  STATUS_CONFIG[status?.toLowerCase() ?? ""] ?? STATUS_CONFIG.default;

// Background class of a status, e.g. "bg-green-500", for dots and markers.
export const getStatusDotClass = (status?: string | null): string | undefined =>
  getStatusConfig(status)
    .classes.split(" ")
    .find((cls) => cls.startsWith("bg-"));

// True while the user counts as present (any status except offline/unknown).
export const isLiveStatus = (status?: string | null): boolean =>
  !!status && !["offline", "default"].includes(status.toLowerCase());

// Statuses the history endpoints accept as a filter; any other returns a 400.
export const HISTORY_STATUSES = [
  "online",
  "break",
  "lunch",
  "brb",
  "rec",
  "coaching",
  "team_meeting",
  "offline",
];

// Statuses a user can pick by hand; offline is reached by logging out.
const UNSELECTABLE_STATUSES = ["default", "offline"];

export const SELECTABLE_STATUSES: [string, StatusEntry][] = Object.entries(
  STATUS_CONFIG,
).filter(([id]) => !UNSELECTABLE_STATUSES.includes(id));
