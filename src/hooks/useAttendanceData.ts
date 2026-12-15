// src/hooks/useAttendanceData.ts
import { useMemo } from "react";
import {
  RELEVANT_STATUSES,
  STATUS_TO_TREMOR_COLOR,
} from "../components/reports/analyticsConfig";

interface MetricRow {
  date: string;
  status: string;
  total_minutes?: number | string;
  overrate_minutes?: number | string;
  occurrences?: number;
  worked_hours?: number;
}

export interface AttendanceMetricsData {
  data?: MetricRow[];
}

/**
 * Fila diaria del acumulador: campos fijos más claves dinámicas
 * `${status}_usage|_overrate|_count`; la aritmética coacciona con num().
 */
interface DateRow {
  date: string;
  "Worked Hours": number;
  "Total Overrate": number;
  online_count: number;
  [key: string]: number | string;
}

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

// The backend labels team meetings inconsistently; fold both into one key.
const normalizeStatus = (raw: string): string => {
  const status = raw.toLowerCase();
  return status === "meeting" || status === "team" ? "team_meeting" : status;
};

/**
 * Shapes the raw per-status rows into chart-ready data for My Attendance:
 * daily rows for the stacked usage bars and the payroll area, plus a per-status
 * overrate ranking. Hidden/filtered statuses are zeroed (not removed) so the
 * usage bars animate smoothly.
 */
export const useAttendanceData = (
  metrics: AttendanceMetricsData | null | undefined,
  appliedStatus: string | null,
  hiddenCats: Set<string>,
) =>
  useMemo(() => {
    const rawData = metrics?.data || [];
    const dateMap: Record<string, DateRow> = {};

    rawData.forEach((curr) => {
      const dateKey = new Date(curr.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      if (!dateMap[dateKey]) {
        dateMap[dateKey] = {
          date: dateKey,
          "Worked Hours": 0,
          "Total Overrate": 0,
          online_count: 0,
        };
        RELEVANT_STATUSES.forEach((st) => {
          dateMap[dateKey][`${st}_usage`] = 0;
          dateMap[dateKey][`${st}_overrate`] = 0;
          dateMap[dateKey][`${st}_count`] = 0;
        });
      }

      const row = dateMap[dateKey];
      const statusKey = normalizeStatus(curr.status);
      if (RELEVANT_STATUSES.includes(statusKey)) {
        const overrate = parseFloat(String(curr.overrate_minutes || 0));
        row[`${statusKey}_usage`] =
          num(row[`${statusKey}_usage`]) +
          parseFloat(String(curr.total_minutes || 0));
        row[`${statusKey}_overrate`] =
          num(row[`${statusKey}_overrate`]) + overrate;
        row[`${statusKey}_count`] =
          num(row[`${statusKey}_count`]) + num(curr.occurrences);
        row["Total Overrate"] += overrate;
      } else if (statusKey === "online") {
        row["online_count"] += num(curr.occurrences);
      }
      row["Worked Hours"] = Math.max(
        row["Worked Hours"],
        num(curr.worked_hours),
      );
    });

    const initialData = Object.values(dateMap);

    // Statuses with real data in the period (or the one being filtered).
    const visibleStatuses = RELEVANT_STATUSES.filter(
      (st) =>
        initialData.some((d) => num(d[`${st}_usage`]) > 0) ||
        appliedStatus === st,
    );

    const chartData = initialData.map((item) => {
      const row = { ...item };
      RELEVANT_STATUSES.forEach((st) => {
        if (hiddenCats.has(st) || (appliedStatus && appliedStatus !== st)) {
          row[`${st}_usage`] = 0;
        }
      });
      return row;
    });

    const usageConfig = {
      cats: visibleStatuses.map((st) => `${st}_usage`),
      cols: visibleStatuses.map((st) => STATUS_TO_TREMOR_COLOR[st] || "blue"),
    };

    // Total excess time per status across the period, highest first.
    const overrateByStatus = visibleStatuses
      .filter((st) => !appliedStatus || appliedStatus === st)
      .map((st) => ({
        status: st,
        total: initialData.reduce(
          (sum, d) => sum + num(d[`${st}_overrate`]),
          0,
        ),
      }))
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total);

    return { chartData, usageConfig, visibleStatuses, overrateByStatus };
  }, [metrics, appliedStatus, hiddenCats]);
