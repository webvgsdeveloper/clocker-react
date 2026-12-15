// src/components/reports/KPICards.tsx
import { useMemo } from "react";
import Card from "../common/Card";
import { formatAxisValue } from "./analyticsConfig";
import type { ReportRow } from "../../types/reports.types";

interface KpiItem {
  label: string;
  val: string | number;
  sub?: string;
}

interface KPICardsProps {
  chartData?: ReportRow[];
  data?: ReportRow[];
  isSingleUser?: boolean;
}

const sumOf = (rows: ReportRow[], key: string): number =>
  rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);

const KPICards = ({ chartData, data, isSingleUser = false }: KPICardsProps) => {
  const effectiveData = useMemo(
    () => chartData || data || [],
    [chartData, data],
  );
  const effectiveSingleUser = isSingleUser || Boolean(data);

  const items = useMemo<KpiItem[] | null>(() => {
    if (effectiveData.length === 0) return null;

    const totalOver = sumOf(effectiveData, "Total Overrate");

    if (effectiveSingleUser) {
      return [
        {
          label: "Total worked hours",
          val: `${sumOf(effectiveData, "Worked Hours").toFixed(1)}h`,
        },
        {
          label: "Total overrate",
          val: formatAxisValue(totalOver) || "No overrate",
        },
        { label: "Days analyzed", val: effectiveData.length },
      ];
    }

    const topOffender = [...effectiveData].sort(
      (a, b) =>
        (Number(b["Total Overrate"]) || 0) - (Number(a["Total Overrate"]) || 0),
    )[0];

    return [
      {
        label: "Team worked hours",
        val: `${sumOf(effectiveData, "Worked Hours").toFixed(1)}h`,
      },
      {
        label: "Avg overrate",
        val: formatAxisValue(totalOver / effectiveData.length) || "No overrate",
      },
      {
        label: "Top overrate",
        val: topOffender
          ? formatAxisValue(Number(topOffender["Total Overrate"]))
          : "0m",
        sub: topOffender?.name || "",
      },
      { label: "Staff members", val: effectiveData.length },
    ];
  }, [effectiveData, effectiveSingleUser]);

  if (!items) return null;

  return (
    <div
      className={`mb-6 grid grid-cols-2 gap-4 ${
        items.length >= 4 ? "lg:grid-cols-4" : "sm:grid-cols-3"
      }`}
    >
      {items.map((item) => (
        <Card key={item.label} className="p-5!">
          <p className="text-sm text-vgsblack/60">{item.label}</p>
          <p className="mt-1 text-2xl font-medium tabular-nums text-vgsblack">
            {item.val}
          </p>
          {item.sub && (
            <p className="mt-1 truncate text-sm text-vgsblack/70">{item.sub}</p>
          )}
        </Card>
      ))}
    </div>
  );
};

export default KPICards;
