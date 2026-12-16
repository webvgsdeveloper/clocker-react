// src/components/admin/HistorySkeleton.tsx
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";

const DEFAULT_ROWS = 10;

interface HistorySkeletonProps {
  count?: number;
  instant?: boolean;
}

const HistorySkeleton = ({ count, instant }: HistorySkeletonProps) => (
  <SkeletonGroup
    instant={instant}
    className="rounded-xl border border-vgsgray/30 bg-vgswhite p-5 shadow-xs"
  >
    {Array.from({ length: count || DEFAULT_ROWS }, (_, i) => (
      <div
        key={i}
        className="flex gap-4 border-b border-vgsgray/40 py-4 first:pt-0 last:border-b-0 last:pb-0"
      >
        <Skeleton className="mt-1 h-3 w-3 shrink-0 rounded-full" />
        <div className="flex flex-1 justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <SkeletonText className="h-6 w-24 sm:w-32" />
            <Skeleton className="h-6.5 w-20 rounded-full" />
          </div>
          <div className="flex flex-wrap items-center gap-x-2">
            <SkeletonText className="h-4 w-30" />
            <SkeletonText className="h-4 w-30" />
            <SkeletonText className="h-4 w-10" />
          </div>
        </div>
      </div>
    ))}
  </SkeletonGroup>
);

export default HistorySkeleton;
