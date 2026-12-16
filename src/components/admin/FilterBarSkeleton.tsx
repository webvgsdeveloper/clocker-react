// src/components/admin/FilterBarSkeleton.tsx
import { SkeletonField, SkeletonGroup, SkeletonText } from "../common/Skeleton";

interface FilterBarSkeletonProps {
  showStatusFilter?: boolean;
  showDateFilter?: boolean;
}

const FilterBarSkeleton = ({
  showStatusFilter,
  showDateFilter,
}: FilterBarSkeletonProps) => (
  <SkeletonGroup className="mb-6 flex flex-wrap items-end gap-4 rounded-lg border border-vgsgray/50 bg-vgswhite p-4 shadow-sm">
    <SkeletonField className="min-w-37.5 flex-1" />
    <SkeletonField className="w-40" />
    {showDateFilter && <SkeletonField className="w-72" />}
    {showStatusFilter && <SkeletonField className="w-44" />}
    <div className="flex h-9 w-24 items-center px-4">
      <SkeletonText className="h-5 w-full" />
    </div>
  </SkeletonGroup>
);

export default FilterBarSkeleton;
