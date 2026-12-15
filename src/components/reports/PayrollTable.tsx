// src/components/reports/PayrollTable.tsx
import { useMemo, useState, type ChangeEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faMagnifyingGlass,
  faTriangleExclamation,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";
import Card from "../common/Card";
import SortableHeader from "../common/SortableHeader";
import { Title } from "@tremor/react";
import { formatAxisValue } from "./analyticsConfig";
import { shortenName } from "../../utils/formatters";
import type { ReportRow } from "../../types/reports.types";

interface SortState {
  sortBy: string;
  sortOrder: "ASC" | "DESC";
}

const COLUMNS = [
  { key: "fullName", label: "Employee", align: "left" },
  { key: "Worked Hours", label: "Worked hours", align: "right" },
  { key: "Total Overrate", label: "Overrate", align: "right" },
  { key: "_aux", label: "Aux time", align: "right" },
  { key: "online_count", label: "Sessions", align: "right" },
] as const;

const num = "tabular-nums text-right";
const hours = (v?: number) => `${(v || 0).toFixed(1)}h`;

interface PayrollTableProps {
  rows: ReportRow[];
  onSelectEmployee?: (row: ReportRow) => void;
}

// Team payroll table: search, sortable columns, aggregated totals row, anomaly
// highlighting and row drill-down into a single employee.
const PayrollTable = ({ rows, onSelectEmployee }: PayrollTableProps) => {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortState>({
    sortBy: "Worked Hours",
    sortOrder: "DESC",
  });

  const onSort = (column: string) =>
    setSort((prev) =>
      prev.sortBy === column
        ? { sortBy: column, sortOrder: prev.sortOrder === "ASC" ? "DESC" : "ASC" }
        : { sortBy: column, sortOrder: "DESC" },
    );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? rows.filter((r) => (r.fullName || "").toLowerCase().includes(q))
      : rows;
    const dir = sort.sortOrder === "ASC" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sort.sortBy];
      const bv = b[sort.sortBy];
      if (typeof av === "string" || typeof bv === "string")
        return String(av).localeCompare(String(bv)) * dir;
      return ((Number(av) || 0) - (Number(bv) || 0)) * dir;
    });
  }, [rows, search, sort]);

  const totals = useMemo(
    () => ({
      worked: visible.reduce((s, r) => s + (r["Worked Hours"] || 0), 0),
      overrate: visible.reduce((s, r) => s + (r["Total Overrate"] || 0), 0),
      aux: visible.reduce((s, r) => s + (r._aux || 0), 0),
      sessions: visible.reduce((s, r) => s + (r.online_count || 0), 0),
    }),
    [visible],
  );

  return (
    <Card className="border border-vgsgray overflow-hidden px-0 py-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Title className="text-vgsblack font-medium">Payroll by employee</Title>
        <div className="relative">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-vgsgray"
          />
          <input
            type="text"
            value={search}
            onChange={(e: ChangeEvent<HTMLInputElement>) =>
              setSearch(e.target.value)
            }
            placeholder="Search employee"
            className="w-56 max-w-full rounded-lg border border-vgsgray/40 bg-vgswhite py-1.5 pl-9 pr-3 text-sm text-vgsblack placeholder:text-vgsgray focus:border-vgsdarkblue focus:outline-none"
          />
        </div>
      </div>

      <div className="custom-scrollbar overflow-x-auto">
        <table className="w-full min-w-150 text-sm">
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <SortableHeader
                  key={c.key}
                  label={c.label}
                  column={c.key}
                  currentSort={sort}
                  onSort={onSort}
                  className={`px-4 ${c.align === "left" ? "text-left" : ""}`}
                />
              ))}
              <th className="w-10 bg-vgsgray/10 border-b border-vgsblack/[0.08]" />
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => {
              const flagged = (r._anomalies?.length ?? 0) > 0;
              return (
                <tr
                  key={r.fullName}
                  onClick={() => onSelectEmployee?.(r)}
                  title="View this employee"
                  className={`group cursor-pointer border-b border-vgsblack/[0.05] transition-colors ${
                    flagged ? "bg-yellow-50 hover:bg-yellow-100/70" : "hover:bg-vgsgray/10"
                  }`}
                >
                  <td className="px-4 py-2.5 text-left font-medium text-vgsblack">
                    <span className="flex items-center gap-2">
                      {flagged && (
                        <FontAwesomeIcon
                          icon={faTriangleExclamation}
                          className="text-yellow-500"
                          title={r._anomalies?.join(", ")}
                        />
                      )}
                      <span className="truncate">{shortenName(r.fullName)}</span>
                    </span>
                  </td>
                  <td className={`px-4 py-2.5 ${num} font-semibold text-vgsblack`}>
                    {hours(r["Worked Hours"])}
                  </td>
                  <td className={`px-4 py-2.5 ${num} ${(r["Total Overrate"] || 0) > 0 ? "text-vgsred" : "text-vgsblack/70"}`}>
                    {formatAxisValue(r["Total Overrate"]) || "—"}
                  </td>
                  <td className={`px-4 py-2.5 ${num} text-vgsblack/70`}>
                    {formatAxisValue(r._aux) || "—"}
                  </td>
                  <td className={`px-4 py-2.5 ${num} text-vgsblack/70`}>
                    {r.online_count || 0}
                  </td>
                  <td className="px-2 text-vgsgray">
                    <FontAwesomeIcon
                      icon={faChevronRight}
                      className="text-xs opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </td>
                </tr>
              );
            })}
            {visible.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-vgsgray">
                  No employees match your search
                </td>
              </tr>
            )}
          </tbody>
          {visible.length > 0 && (
            <tfoot>
              <tr className="border-t border-vgsblack/[0.08] bg-vgsgray/10 font-semibold text-vgsblack">
                <td className="px-4 py-2.5 text-left">Team total ({visible.length})</td>
                <td className={`px-4 py-2.5 ${num}`}>{hours(totals.worked)}</td>
                <td className={`px-4 py-2.5 ${num}`}>{formatAxisValue(totals.overrate) || "—"}</td>
                <td className={`px-4 py-2.5 ${num}`}>{formatAxisValue(totals.aux) || "—"}</td>
                <td className={`px-4 py-2.5 ${num}`}>{totals.sessions}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </Card>
  );
};

export default PayrollTable;
