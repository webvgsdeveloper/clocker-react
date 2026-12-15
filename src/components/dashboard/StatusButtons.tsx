// components/dashboard/StatusButtons.tsx
import { SELECTABLE_STATUSES } from "../layout/statusConfig";
import Button from "../common/Button";
import StatusIcon from "../common/StatusIcon";
import SectionTitle from "../common/SectionTitle";

interface StatusButtonsProps {
  currentStatus?: string | null;
  onStatusChange: (id: string) => void;
  loading?: boolean;
}

const StatusButtons = ({
  currentStatus,
  onStatusChange,
  loading,
}: StatusButtonsProps) => (
  <section aria-labelledby="select-status-title" className="flex flex-col">
    <SectionTitle id="select-status-title">Select new status</SectionTitle>

    <div
      role="group"
      aria-label="Available statuses"
      className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
    >
      {SELECTABLE_STATUSES.map(([id, config]) => {
        const isActive = currentStatus === id;

        return (
          <Button
            key={id}
            onClick={() => onStatusChange(id)}
            disabled={loading || isActive}
            variant={isActive ? "blue" : "gray"}
            aria-pressed={isActive}
            animation="translate"
            className={`justify-start gap-3 px-4 py-3 disabled:cursor-default ${
              loading && !isActive ? "opacity-60" : ""
            }`}
          >
            <StatusIcon status={id} onDark={isActive} />
            <span className="text-sm">{config.label}</span>
          </Button>
        );
      })}
    </div>

    <footer className="mt-6 border-t border-vgsblack/8 pt-4 text-sm text-center text-vgsblack/60">
      <p>To go offline, log out. Your status syncs live with your team and every change is logged.</p>
    </footer>
  </section>
);

export default StatusButtons;
