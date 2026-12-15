// src/components/common/StatusIcon.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { getStatusConfig } from "../layout/statusConfig";

const SIZES: Record<string, string> = {
  sm: "h-8 w-8 text-xs",
  md: "h-16 w-16 text-lg",
  lg: "h-24 w-24 border-4 text-4xl",
};

interface StatusIconProps {
  status?: string | null;
  size?: "sm" | "md" | "lg";
  onDark?: boolean;
  className?: string;
}

// Round icon of a status. `onDark` renders it as a translucent white disc
// for use on top of a solid dark button.
const StatusIcon = ({
  status,
  size = "sm",
  onDark = false,
  className = "",
}: StatusIconProps) => {
  const config = getStatusConfig(status);
  const tone = onDark ? "bg-vgswhite/20 text-vgswhite" : config.classes;

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full ${SIZES[size]} ${tone} ${className}`}
    >
      <FontAwesomeIcon icon={config.icon} />
    </span>
  );
};

export default StatusIcon;
