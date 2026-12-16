// src/components/common/Skeleton.tsx
import {
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION, EASE_OUT } from "./animations";

interface BlockProps {
  className?: string;
}

const Skeleton = ({ className = "" }: BlockProps) => (
  <span className={`block max-w-full rounded bg-vgsgray/30 ${className}`} />
);

// Height is the line-height of the text it stands for; the bar is thinner.
export const SkeletonText = ({ className = "" }: BlockProps) => (
  <span className={`flex max-w-full items-center ${className}`}>
    <Skeleton className="h-3/5 w-full" />
  </span>
);

// Label plus control, same box as Input and DateRangePicker.
export const SkeletonField = ({ className = "" }: BlockProps) => (
  <div className={className}>
    <SkeletonText className="mb-1.5 h-5 w-20" />
    <Skeleton className="h-10.5 w-full rounded-lg" />
  </div>
);

// Past this point a group is fully visible (150ms threshold + 150ms fade, see index.css).
const VISIBLE_AFTER_MS = 300;
const HANDOFF_MS = 100;

// Groups that take over from one another (code fallback, then data) share one
// clock, so neither the threshold nor the pulse restarts in between.
const run = { mounted: 0, startedAt: 0, endedAt: -Infinity };

interface SkeletonGroupProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "tbody";
  // The caller already waited for the threshold.
  instant?: boolean;
}

export const SkeletonGroup = ({
  children,
  className = "",
  as: Tag = "div",
  instant = false,
}: SkeletonGroupProps) => {
  const [elapsed] = useState(() => {
    const now = performance.now();
    if (run.mounted === 0 && now - run.endedAt > HANDOFF_MS) {
      run.startedAt = now;
    }
    const sinceStart = now - run.startedAt;
    return Math.round(
      instant ? Math.max(sinceStart, VISIBLE_AFTER_MS) : sinceStart,
    );
  });

  useEffect(() => {
    run.mounted += 1;
    return () => {
      run.mounted -= 1;
      run.endedAt = performance.now();
    };
  }, []);

  return (
    <Tag
      aria-hidden="true"
      className={`skeleton ${className}`}
      style={{ "--skeleton-elapsed": `${elapsed}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  );
};

interface SkeletonSwapProps {
  loading: boolean;
  skeleton: ReactNode;
  children: ReactNode;
  className?: string;
}

// Crossfades skeleton and content; the outgoing one leaves the layout flow.
export const SkeletonSwap = ({
  loading,
  skeleton,
  children,
  className = "",
}: SkeletonSwapProps) => (
  <div className={`relative ${className}`} aria-busy={loading}>
    {loading && (
      <span role="status" className="sr-only">
        Loading
      </span>
    )}
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={loading ? "skeleton" : "content"}
        // Without this, children that inherit an ancestor's variants stay hidden.
        inherit={false}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: DURATION.fast, ease: EASE_OUT }}
      >
        {loading ? skeleton : children}
      </motion.div>
    </AnimatePresence>
  </div>
);

export default Skeleton;
