// src/components/layout/SidebarStatus.tsx
import { useMyStatus } from "../../contexts/MyStatusContext";
import { useElapsedTime } from "../../hooks/useElapsedTime";
import { getStatusConfig, isLiveStatus } from "./statusConfig";
import LiveDot from "../common/LiveDot";
import Skeleton, { SkeletonGroup } from "../common/Skeleton";

interface SidebarStatusProps {
  compact?: boolean;
  onClick: () => void;
}

const SidebarStatus = ({ compact, onClick }: SidebarStatusProps) => {
  const { status, lastUpdate, isLoaded, isLoading } = useMyStatus();
  const elapsed = useElapsedTime(lastUpdate);

  if (isLoading) {
    return (
      <SkeletonGroup>
        <Skeleton
          className={`rounded-lg ${compact ? "mx-auto h-9 w-9" : "h-11.5 w-full"}`}
        />
      </SkeletonGroup>
    );
  }
  if (!isLoaded) return null;

  const config = getStatusConfig(status);
  const live = isLiveStatus(status);
  const summary = `${config.label}, ${elapsed}`;

  if (compact) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={summary}
        aria-label={`My status: ${summary}`}
        className="mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg transition-colors duration-150 hover:bg-vgsgray/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2"
      >
        <LiveDot status={status} live={live} />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`My status: ${summary}`}
      className="w-full flex items-center justify-between cursor-pointer rounded-lg border border-vgsblack/8 bg-vgsgray/10 p-3 text-left transition-colors duration-150 hover:bg-vgsgray/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2"
    >
      <span className="flex items-center gap-2 text-sm font-medium text-vgsblack">
        <LiveDot status={status} live={live} />
        {config.label}
      </span>
      <span className="block text-sm tabular-nums text-vgsblack/60">
        {elapsed}
      </span>
    </button>
  );
};

export default SidebarStatus;
