// src/components/common/StatusBadge.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { STATUS_CONFIG } from "../layout/statusConfig";

interface StatusBadgeProps {
  status?: string | null;
  className?: string;
}

const StatusBadge = ({ status, className = "" }: StatusBadgeProps) => {
  let normalizedStatus = status ? status.trim().toLowerCase() : "offline";
  if (normalizedStatus === "meeting" || normalizedStatus === "team") {
    normalizedStatus = "team_meeting";
  }
  const config = STATUS_CONFIG[normalizedStatus] || STATUS_CONFIG.default;
  return (
    <div
      className={`px-3 py-1 rounded-full text-xs font-medium border ${config.classes} flex items-center gap-2 w-fit ${className}`}
    >
      <FontAwesomeIcon icon={config.icon} />
      <span>{config.label}</span>
    </div>
  );
};

export default StatusBadge;
