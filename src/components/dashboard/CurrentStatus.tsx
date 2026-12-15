// src/components/dashboard/CurrentStatus.tsx
import type { HTMLAttributes, ReactNode } from "react";
import { faClockRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { getStatusConfig, isLiveStatus } from "../layout/statusConfig";
import { useElapsedTime } from "../../hooks/useElapsedTime";
import Button from "../common/Button";
import StatusIcon from "../common/StatusIcon";
import LiveDot from "../common/LiveDot";

const CLOCK_FORMAT: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
};

interface MetricProps extends HTMLAttributes<HTMLElement> {
  label: ReactNode;
  children?: ReactNode;
}

const Metric = ({ label, children, ...props }: MetricProps) => (
  <div>
    <dt className="text-sm text-vgsblack/60">{label}</dt>
    <dd
      className="mt-1 text-2xl font-medium tabular-nums text-vgsblack"
      {...props}
    >
      {children}
    </dd>
  </div>
);

interface CurrentStatusProps {
  status?: string | null;
  lastUpdate?: string | number | Date | null;
  onOpenHistory?: () => void;
  isHistoryOpen?: boolean;
}

const CurrentStatus = ({
  status,
  lastUpdate,
  onOpenHistory,
  isHistoryOpen = false,
}: CurrentStatusProps) => {
  const config = getStatusConfig(status);
  const elapsed = useElapsedTime(lastUpdate);

  return (
    <section
      aria-label="Current status"
      className="flex flex-wrap items-center gap-x-8 gap-y-6"
    >
      <div className="flex items-center gap-4">
        <StatusIcon status={status} size="md" />
        <div>
          <p className="text-xl font-semibold text-vgsblack">{config.label}</p>
          <p className="text-sm text-vgsblack/60">{config.description}</p>
        </div>
      </div>

      <div className="ml-auto flex flex-wrap items-center justify-end gap-x-6 gap-y-4">
        {lastUpdate && (
          <dl className="flex gap-10">
            <Metric
              label={
                <span className="inline-flex items-center gap-2">
                  <LiveDot status={status} live={isLiveStatus(status)} />
                  Time in status
                </span>
              }
              role="timer"
            >
              {elapsed}
            </Metric>
            <Metric label="Last change">
              {new Date(lastUpdate).toLocaleTimeString([], CLOCK_FORMAT)}
            </Metric>
          </dl>
        )}
        {onOpenHistory && (
          <div
            className={
              lastUpdate ? "sm:border-l sm:border-vgsgray/30 sm:py-2 sm:pl-6" : ""
            }
          >
            <Button
              variant={isHistoryOpen ? "active" : "gray"}
              icon={faClockRotateLeft}
              onClick={onOpenHistory}
              aria-expanded={isHistoryOpen}
              title="View my status history"
            >
              My History
            </Button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CurrentStatus;
