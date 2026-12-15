// src/components/reports/AnalyticsTooltip.tsx
import { motion } from "framer-motion";
import type { CustomTooltipProps } from "@tremor/react";
import { tooltipVariants } from "../common/animations";
import StatusBadge from "../common/StatusBadge";
import { formatDuration, shortenName } from "../../utils/formatters";
import type { ReportRow } from "../../types/reports.types";

interface AnalyticsTooltipProps extends CustomTooltipProps {
  isPayroll?: boolean;
}

const AnalyticsTooltip = ({
  payload,
  active,
  label,
  isPayroll = false,
}: AnalyticsTooltipProps) => {
  if (!active || !payload?.length) return null;
  const data = (payload[0].payload ?? {}) as ReportRow;

  return (
    <motion.div
      variants={tooltipVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-y-1 min-w-50 w-52 p-3 rounded-md border border-vgsgray border-dashed bg-vgswhite shadow-lg z-50"
    >
      <div className="border-b border-vgsgray/20 pb-1 mb-1">
        <p className="text-[10px] font-bold text-vgsblack uppercase tracking-tight">
          {shortenName(data.fullName) || label}
        </p>
        {data.dateLabel && (
          <p className="text-[9px] text-vgsgray">{data.dateLabel}</p>
        )}
      </div>
      {payload.map((category, idx) => {
        const value = Number(category.value) || 0;
        if (value <= 0) return null;

        const cleanStatus = isPayroll
          ? "online"
          : String(category.dataKey)
              .replace("_usage", "")
              .replace("_overrate", "");

        const count = data[`${cleanStatus}_count`] || 0;

        return (
          <div
            key={idx}
            className="w-full flex gap-x-2 text-xs font-bold items-center"
          >
            <span className="text-vgsgray font-mono min-w-3.75">
              {String(count)}
            </span>
            <StatusBadge status={cleanStatus} />
            <p className="ml-auto text-vgsgray font-mono">
              {formatDuration(isPayroll ? value * 60 : value)}
            </p>
          </div>
        );
      })}
    </motion.div>
  );
};

export default AnalyticsTooltip;
