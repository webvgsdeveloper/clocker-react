// src/components/admin/StatusGridSkeleton.tsx
import Card from "../common/Card";
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";

const DEFAULT_COUNT = 6;

interface StatusGridSkeletonProps {
  view?: string;
  count?: number;
  instant?: boolean;
}

const StatusGridSkeleton = ({
  view = "grid",
  count,
  instant,
}: StatusGridSkeletonProps) => {
  const items = Array.from({ length: count || DEFAULT_COUNT });

  if (view === "grid") {
    return (
      <SkeletonGroup
        instant={instant}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
      >
        {items.map((_, i) => (
          <Card key={i}>
            <div className="flex items-center gap-3">
              <Skeleton className="h-12 w-12 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1">
                <SkeletonText className="h-6 w-32" />
                <SkeletonText className="h-4 w-24" />
              </div>
              <Skeleton className="h-6.5 w-20 shrink-0 rounded-full" />
            </div>
          </Card>
        ))}
      </SkeletonGroup>
    );
  }

  return (
    <SkeletonGroup
      instant={instant}
      className="overflow-hidden rounded-lg border border-vgsgray/30 bg-vgswhite shadow-xs"
    >
      <div className="h-10 border-b border-vgsblack/8 bg-vgsgray/10" />
      {items.map((_, i) => (
        <div
          key={i}
          className="grid h-18.25 grid-cols-3 items-center gap-4 border-b border-vgsgray/20 px-6"
        >
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <SkeletonText className="h-4 w-28" />
          </div>
          <Skeleton className="mx-auto h-6.5 w-20 rounded-full" />
          <SkeletonText className="mx-auto h-4 w-16" />
        </div>
      ))}
    </SkeletonGroup>
  );
};

export default StatusGridSkeleton;
