import type { Id } from "./common.types";

export interface ReportFilters {
  startDate?: string | Date;
  endDate?: string | Date;
  userId?: Id | null;
  status?: string | null;
}

export interface PayrollRow {
  user_id: Id;
  nombre?: string;
  totalSeconds?: number;
  overrateSeconds?: number;
  [metric: string]: unknown;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  [series: string]: string | number;
}

/** Analytics row; dynamic keys follow `${status}_usage|overrate|count`. */
export interface ReportRow {
  name?: string;
  fullName?: string;
  dateLabel?: string;
  index?: string;
  _aux?: number;
  _anomalies?: string[];
  online_count?: number;
  "Worked Hours"?: number;
  "Total Overrate"?: number;
  [key: string]: number | string | string[] | undefined;
}

export interface ChartSeriesConfig {
  cats: string[];
  cols: string[];
}
