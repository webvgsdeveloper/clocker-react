// src/components/reports/analyticsConfig.ts

export const RELEVANT_STATUSES: string[] = [
  "break",
  "lunch",
  "brb",
  "rec",
  "coaching",
  "team_meeting",
];

export const STATUS_TO_TREMOR_COLOR: Record<string, string> = {
  break: "yellow",
  lunch: "orange",
  brb: "purple",
  rec: "red",
  coaching: "indigo",
  team_meeting: "cyan",
  online: "green",
};

export const formatAxisValue = (value?: number, isPayroll = false): string => {
  if (!value || value === 0) return "";
  if (isPayroll) return `${Math.round(value)}h`;
  if (value >= 60) {
    let hours = Math.floor(value / 60);
    let mins = Math.round(value % 60);
    if (mins === 60) {
      hours += 1;
      mins = 0;
    }
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }
  return `${Math.round(value)}m`;
};

export const getFirstName = (name?: string): string =>
  name ? name.trim().split(" ")[0] : "User";

// Quick date presets shown next to the range picker. Each returns [start, end]
// with full day boundaries so the metrics query covers the whole span.
export const DATE_PRESETS: { key: string; label: string }[] = [
  { key: "today", label: "Today" },
  { key: "week", label: "This week" },
  { key: "fortnight", label: "Fortnight" },
  { key: "month", label: "This month" },
];

export const getPresetRange = (key: string): [Date, Date] => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  if (key === "week") {
    const dow = start.getDay(); // 0 = Sunday
    start.setDate(start.getDate() - (dow === 0 ? 6 : dow - 1)); // back to Monday
  } else if (key === "fortnight") {
    start.setDate(start.getDate() <= 15 ? 1 : 16);
  } else if (key === "month") {
    start.setDate(1);
  }
  // "today" keeps start at the beginning of the current day.
  return [start, end];
};

// Thresholds for flagging atypical rows. Anomalies are relative to the dataset
// average (so they adapt to the selected period) but never below the floor.
export const ANOMALY = {
  overrateFloorMin: 45,
  overrateFactor: 1.75,
  auxFloorMin: 90,
  auxFactor: 1.6,
} as const;

export const KPI_COLOR_MAP: Record<string, { border: string; text: string }> = {
  green: {
    border: "border-t-green-500",
    text: "text-green-600",
  },
  red: {
    border: "border-t-red-500",
    text: "text-red-600",
  },
  blue: {
    border: "border-t-blue-500",
    text: "text-blue-600",
  },
  teal: {
    border: "border-t-teal-500",
    text: "text-teal-600",
  },
};
