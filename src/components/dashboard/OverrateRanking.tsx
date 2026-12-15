// src/components/dashboard/OverrateRanking.tsx
import StatusBadge from "../common/StatusBadge";
import { formatAxisValue } from "../reports/analyticsConfig";

interface OverrateItem {
  status: string;
  total: number;
}

interface OverrateRankingProps {
  items: OverrateItem[];
}

// Secondary panel next to the main usage chart: total excess time per status,
// as a ranked list of thin bars so it reads as a different kind of view.
const OverrateRanking = ({ items }: OverrateRankingProps) => {
  if (items.length === 0) {
    return (
      <p className="mt-6 text-sm text-vgsblack/60">
        No excess time in this period
      </p>
    );
  }

  const max = items[0].total;

  return (
    <ul className="mt-6 space-y-4">
      {items.map(({ status, total }) => (
        <li key={status} className="flex items-center gap-3">
          <StatusBadge status={status} className="shrink-0" />
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-vgsblack/8"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-vgsred"
              style={{ width: `${Math.max((total / max) * 100, 4)}%` }}
            />
          </div>
          <span className="shrink-0 text-sm font-medium tabular-nums text-vgsblack">
            {formatAxisValue(total)}
          </span>
        </li>
      ))}
    </ul>
  );
};

export default OverrateRanking;
