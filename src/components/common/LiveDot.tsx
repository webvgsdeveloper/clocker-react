// src/components/common/LiveDot.tsx
import { getStatusDotClass } from "../layout/statusConfig";

interface LiveDotProps {
  status?: string | null;
  live?: boolean;
}

// Small dot in the color of a status. It only pulses while `live` is true,
// since it is the one loop that reflects real, ongoing data.
const LiveDot = ({ status, live = true }: LiveDotProps) => {
  const color = getStatusDotClass(status);

  return (
    <span aria-hidden="true" className="relative flex h-2 w-2 shrink-0">
      {live && (
        <span
          className={`absolute inline-flex h-full w-full rounded-full opacity-60 motion-safe:animate-ping ${color}`}
        />
      )}
      <span className={`relative inline-flex h-2 w-2 rounded-full ${color}`} />
    </span>
  );
};

export default LiveDot;
