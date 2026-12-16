// src/components/events/EventsSkeleton.tsx
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";

const EventCardSkeleton = () => (
  <div className="flex flex-col overflow-hidden rounded-xl border border-vgsgray/20 bg-vgswhite shadow-xs">
    <div className="flex items-center justify-between border-b border-vgsgray/10 px-5 pt-4 pb-2">
      <Skeleton className="h-5 w-20 rounded-full" />
      <Skeleton className="h-5 w-16 rounded-full" />
    </div>
    <div className="space-y-4 p-5">
      <div className="space-y-2">
        <SkeletonText className="h-5.5 w-3/4" />
        <SkeletonText className="h-5 w-full" />
      </div>
      <div className="space-y-2 border-t border-vgsgray/15 pt-2">
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-5 shrink-0 rounded-full" />
          <SkeletonText className="h-4 w-28" />
        </div>
        <div className="flex justify-between">
          <SkeletonText className="h-4 w-24" />
          <SkeletonText className="h-4 w-16" />
        </div>
        <SkeletonText className="h-4.5 w-32" />
      </div>
      <div className="space-y-2 rounded-lg border border-vgsgray/15 bg-vgsgray/5 p-3">
        <SkeletonText className="h-4 w-28" />
        <Skeleton className="h-1.5 w-full rounded-full" />
        <div className="flex items-center justify-between pt-1">
          <SkeletonText className="h-4 w-20" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      </div>
    </div>
    <div className="border-t border-vgsgray/15 bg-vgsgray/5 px-5 py-3">
      <Skeleton className="h-9 w-24 rounded-lg" />
    </div>
  </div>
);

interface EventsGridSkeletonProps {
  count?: number;
  instant?: boolean;
}

export const EventsGridSkeleton = ({
  count,
  instant,
}: EventsGridSkeletonProps) => (
  <SkeletonGroup
    instant={instant}
    className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
  >
    {Array.from({ length: count || 3 }, (_, i) => (
      <EventCardSkeleton key={i} />
    ))}
  </SkeletonGroup>
);

export const EventDetailSkeleton = () => (
  <SkeletonGroup className="space-y-6">
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <div
          key={i}
          className="rounded-xl border border-vgsgray/20 bg-vgsgray/5 p-3"
        >
          <SkeletonText className="mx-auto h-4 w-16" />
          <SkeletonText className="mx-auto mt-1 h-8 w-8" />
        </div>
      ))}
    </div>
    <div className="space-y-3">
      <Skeleton className="h-6 w-40 rounded-full" />
      <div className="flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-9 flex-1 rounded-lg" />
        <Skeleton className="h-9 w-64 rounded-lg" />
      </div>
      <div className="divide-y divide-vgsgray/20 rounded-xl border border-vgsgray/20">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-3 p-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            <SkeletonText className="h-4 w-32" />
            <Skeleton className="ml-auto h-6 w-20 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  </SkeletonGroup>
);

// Whole section, shown while the module's code downloads.
const EventsSkeleton = () => (
  <div className="space-y-6">
    <SkeletonGroup className="flex flex-col items-start justify-between gap-4 rounded-xl border border-vgsgray/20 bg-vgswhite p-4 shadow-xs lg:flex-row lg:items-center">
      <SkeletonText className="h-8.5 w-48" />
      <div className="flex w-full flex-wrap items-center gap-3 lg:w-auto">
        <Skeleton className="h-9.5 w-48 rounded-lg" />
        <Skeleton className="h-9 w-28 rounded-lg" />
        <Skeleton className="h-9 w-44 rounded-lg sm:w-56" />
        <Skeleton className="h-9 w-20 rounded-lg" />
      </div>
    </SkeletonGroup>
    <EventsGridSkeleton />
  </div>
);

export default EventsSkeleton;
