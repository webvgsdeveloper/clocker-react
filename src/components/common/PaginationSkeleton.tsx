// src/components/common/PaginationSkeleton.tsx
import Skeleton, { SkeletonGroup, SkeletonText } from "./Skeleton";

const PaginationSkeleton = () => (
  <SkeletonGroup className="mt-6 flex flex-col items-center pb-6">
    <div className="mb-2 flex gap-2">
      <Skeleton className="h-8 w-9 rounded-lg" />
      <Skeleton className="h-8 w-9.5 rounded-lg" />
      <Skeleton className="h-8 w-9 rounded-lg" />
    </div>
    <SkeletonText className="h-4 w-32" />
  </SkeletonGroup>
);

export default PaginationSkeleton;
