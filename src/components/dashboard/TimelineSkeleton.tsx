// src/components/dashboard/TimelineSkeleton.tsx
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";

interface TimelineSkeletonProps {
  count?: number;
  instant?: boolean;
}

const TimelineSkeleton = ({ count, instant }: TimelineSkeletonProps) => (
  <SkeletonGroup instant={instant} className="space-y-8">
    {Array.from({ length: count || 5 }, (_, i) => (
      <div key={i} className="relative pl-10">
        <Skeleton className="absolute top-1 left-0 h-8 w-8 rounded-full" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-6.5 w-20 rounded-full" />
          <SkeletonText className="h-5 w-12" />
        </div>
        <div className="mt-1 flex gap-3">
          <SkeletonText className="h-4 w-24" />
          <SkeletonText className="h-4 w-24" />
        </div>
      </div>
    ))}
  </SkeletonGroup>
);

export default TimelineSkeleton;
