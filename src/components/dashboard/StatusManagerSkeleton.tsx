// src/components/dashboard/StatusManagerSkeleton.tsx
import Card from "../common/Card";
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";
import { SELECTABLE_STATUSES } from "../layout/statusConfig";

export const CurrentStatusSkeleton = () => (
  <SkeletonGroup className="flex flex-wrap items-center gap-x-8 gap-y-6">
    <div className="flex items-center gap-4">
      <Skeleton className="h-16 w-16 shrink-0 rounded-full" />
      <div>
        <SkeletonText className="h-7 w-24" />
        <SkeletonText className="h-5 w-48" />
      </div>
    </div>
    <div className="ml-auto flex flex-wrap items-center justify-end gap-x-6 gap-y-4">
      <div className="flex gap-10">
        <div>
          <SkeletonText className="h-5 w-28" />
          <SkeletonText className="mt-1 h-8 w-26" />
        </div>
        <div>
          <SkeletonText className="h-5 w-20" />
          <SkeletonText className="mt-1 h-8 w-34" />
        </div>
      </div>
      <div className="sm:border-l sm:border-vgsgray/30 sm:py-2 sm:pl-6">
        <Skeleton className="h-9 w-33 rounded-lg" />
      </div>
    </div>
  </SkeletonGroup>
);

// Whole section, shown while the module's code downloads.
const StatusManagerSkeleton = () => (
  <div className="flex flex-col gap-6">
    <Card>
      <CurrentStatusSkeleton />
    </Card>
    <Card>
      <SkeletonGroup>
        <SkeletonText className="h-6 w-40" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SELECTABLE_STATUSES.map(([id]) => (
            <Skeleton key={id} className="h-14 rounded-lg" />
          ))}
        </div>
        <div className="mt-6 border-t border-vgsblack/8 pt-4">
          <SkeletonText className="mx-auto h-5 w-120" />
        </div>
      </SkeletonGroup>
    </Card>
  </div>
);

export default StatusManagerSkeleton;
