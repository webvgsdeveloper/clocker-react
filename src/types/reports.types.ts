import type { Id } from "./common.types";

/** Filtros del panel de reportes/nómina. */
export interface ReportFilters {
  startDate?: string | Date;
  endDate?: string | Date;
  userId?: Id | null;
  status?: string | null;
}

/** Fila de la tabla de nómina (reports/metrics). */
export interface PayrollRow {
  user_id: Id;
  nombre?: string;
  totalSeconds?: number;
  overrateSeconds?: number;
  [metric: string]: unknown;
}

/** Punto de datos genérico para los gráficos de @tremor/react. */
export interface ChartDataPoint {
  label: string;
  value: number;
  [series: string]: string | number;
}

/**
 * Fila de datos de analítica tal como la consumen las tablas y gráficos de
 * reportes. Las claves dinámicas `${status}_usage`, `${status}_overrate` y
 * `${status}_count` comparten el index signature.
 */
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

/** Categorías y colores de una serie de @tremor/react. */
export interface ChartSeriesConfig {
  cats: string[];
  cols: string[];
}
