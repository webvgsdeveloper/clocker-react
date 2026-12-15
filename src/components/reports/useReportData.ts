// src/components/reports/useReportData.ts
import { useMemo } from "react";
import {
  RELEVANT_STATUSES,
  STATUS_TO_TREMOR_COLOR,
  getFirstName,
  ANOMALY,
} from "./analyticsConfig";
import type { ReportRow, Id } from "../../types";

interface ChartConfig {
  cats: string[];
  cols: string[];
}

/** Fila cruda de métricas tal como la entrega el backend (status/metrics). */
export interface MetricRow {
  status: string;
  date?: string;
  user_name?: string;
  user_id?: Id;
  total_minutes?: number | string;
  overrate_minutes?: number | string;
  occurrences?: number;
  worked_hours?: number;
}

/**
 * Fila del acumulador del gráfico: campos fijos conocidos más las claves
 * dinámicas `${status}_usage|_overrate|_count`. El índice abarca todos los
 * tipos de valor presentes, así que la aritmética coacciona con Number().
 */
interface ChartRow {
  index: string;
  fullName?: string;
  userId?: Id | null;
  dateLabel?: string | null;
  name: string;
  "Worked Hours": number;
  "Total Overrate": number;
  online_count: number;
  _anomalies?: string[];
  _aux?: number;
  [key: string]: number | string | string[] | Id | null | undefined;
}

const num = (v: unknown): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

interface TeamTotals {
  workedHours: number;
  overrate: number;
  staff: number;
  flagged: number;
}

interface ReportData {
  chartData: ReportRow[];
  usageConfig: ChartConfig;
  overrateConfig: ChartConfig;
  usageVisibleStatuses: string[];
  overrateVisibleStatuses: string[];
  isSingleUser: boolean;
  hasWorkedHours: boolean;
  teamTotals: TeamTotals;
}

interface UseReportDataParams {
  // Respuesta cruda de la API (forma dinámica); se valida a nivel de campo.
  metrics?: { data?: MetricRow[] } | null;
  appliedUser?: string | number;
  appliedStatus?: string;
  hiddenCats: Set<string>;
}

const auxOf = (row: ChartRow): number =>
  num(row.break_usage) + num(row.lunch_usage) + num(row.brb_usage);

// Transforms the raw metrics into chart-ready rows, chart configs, team totals
// and per-row anomaly flags. Pure data layer so ReportsPanel stays presentational.
export default function useReportData({
  metrics,
  appliedUser,
  appliedStatus,
  hiddenCats,
}: UseReportDataParams): ReportData {
  return useMemo(() => {
    const rawData: MetricRow[] = metrics?.data || [];
    const isSingle = !!appliedUser;
    const dataMap: Record<string, ChartRow> = {};

    rawData.forEach((curr) => {
      if (
        appliedStatus &&
        curr.status.toLowerCase() !== appliedStatus.toLowerCase()
      )
        return;
      const userName = curr.user_name ?? "";
      const currDate = new Date(curr.date ?? 0);
      const groupKey = isSingle
        ? currDate.toISOString().split("T")[0]
        : userName;

      if (!dataMap[groupKey]) {
        dataMap[groupKey] = {
          index: isSingle
            ? currDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : getFirstName(userName),
          fullName: userName,
          userId: curr.user_id ?? null,
          dateLabel: isSingle
            ? currDate.toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            : null,
          name: getFirstName(userName),
          "Worked Hours": 0,
          "Total Overrate": 0,
          online_count: 0,
        };
        RELEVANT_STATUSES.forEach((st) => {
          dataMap[groupKey][`${st}_usage`] = 0;
          dataMap[groupKey][`${st}_overrate`] = 0;
          dataMap[groupKey][`${st}_count`] = 0;
        });
      }

      const row = dataMap[groupKey];
      const rawStatus = curr.status.toLowerCase();
      const statusKey =
        rawStatus === "meeting" || rawStatus === "team"
          ? "team_meeting"
          : rawStatus;

      if (RELEVANT_STATUSES.includes(statusKey)) {
        row[`${statusKey}_usage`] =
          num(row[`${statusKey}_usage`]) + num(curr.total_minutes);
        const overVal = num(curr.overrate_minutes);
        row[`${statusKey}_overrate`] =
          num(row[`${statusKey}_overrate`]) + overVal;
        row["Total Overrate"] += overVal;
        row[`${statusKey}_count`] =
          num(row[`${statusKey}_count`]) + num(curr.occurrences);
      } else if (statusKey === "online") {
        row["online_count"] += num(curr.occurrences);
      }

      row["Worked Hours"] = isSingle
        ? num(curr.worked_hours)
        : row["Worked Hours"] + num(curr.worked_hours);
    });

    const initialData: ChartRow[] = Object.values(dataMap);

    const getAvailableStatuses = (suffix: string) =>
      RELEVANT_STATUSES.filter((st) =>
        initialData.some((d) => num(d[`${st}_${suffix}`]) > 0),
      );

    const usageVisible = getAvailableStatuses("usage");
    const overrateVisible = getAvailableStatuses("overrate");
    const hasWorked = initialData.some((d) => d["Worked Hours"] > 0);

    // Anomaly thresholds relative to the dataset average (adapts to the period).
    const n = initialData.length || 1;
    const avgOver =
      initialData.reduce((s, r) => s + (r["Total Overrate"] || 0), 0) / n;
    const avgAux = initialData.reduce((s, r) => s + auxOf(r), 0) / n;
    const flagRow = (r: ChartRow): string[] => {
      const flags: string[] = [];
      const over = r["Total Overrate"] || 0;
      if (over >= ANOMALY.overrateFloorMin && over > ANOMALY.overrateFactor * avgOver)
        flags.push("High overrate");
      const aux = auxOf(r);
      if (aux >= ANOMALY.auxFloorMin && aux > ANOMALY.auxFactor * avgAux)
        flags.push("Excess aux time");
      return flags;
    };

    const finalChartData: ChartRow[] = initialData.map((item) => {
      const newItem: ChartRow = {
        ...item,
        _anomalies: flagRow(item),
        _aux: auxOf(item),
      };
      RELEVANT_STATUSES.forEach((st) => {
        if (hiddenCats.has(st)) {
          newItem[`${st}_usage`] = 0;
          newItem[`${st}_overrate`] = 0;
        }
      });
      return newItem;
    });

    const getChartConfig = (
      availableList: string[],
      suffix: string,
    ): ChartConfig => ({
      cats: availableList.map((st) => `${st}_${suffix}`),
      cols: availableList.map((st) => STATUS_TO_TREMOR_COLOR[st] || "blue"),
    });

    const teamTotals: TeamTotals = {
      workedHours: initialData.reduce((s, r) => s + (r["Worked Hours"] || 0), 0),
      overrate: initialData.reduce((s, r) => s + (r["Total Overrate"] || 0), 0),
      staff: initialData.length,
      flagged: finalChartData.filter((r) => (r._anomalies?.length ?? 0) > 0)
        .length,
    };

    return {
      chartData: finalChartData as ReportRow[],
      usageConfig: getChartConfig(usageVisible, "usage"),
      overrateConfig: getChartConfig(overrateVisible, "overrate"),
      usageVisibleStatuses: usageVisible,
      overrateVisibleStatuses: overrateVisible,
      isSingleUser: isSingle,
      hasWorkedHours: hasWorked,
      teamTotals,
    };
  }, [metrics, appliedUser, appliedStatus, hiddenCats]);
}
