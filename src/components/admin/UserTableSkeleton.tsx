// src/components/admin/UserTableSkeleton.tsx
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";

const DEFAULT_ROWS = 10;

interface UserRowsSkeletonProps {
  count?: number;
  instant?: boolean;
}

export const UserRowsSkeleton = ({ count, instant }: UserRowsSkeletonProps) => (
  <SkeletonGroup as="tbody" instant={instant}>
    {Array.from({ length: count || DEFAULT_ROWS }, (_, i) => (
      <tr key={i} className="h-15.25 border-b border-vgsgray/50 bg-vgswhite">
        <td className="px-6">
          <SkeletonText className="h-5 w-24" />
        </td>
        <td className="px-6">
          <SkeletonText className="h-5 w-44" />
        </td>
        <td className="px-4">
          <Skeleton className="mx-auto h-6 w-20 rounded-full" />
        </td>
        <td className="px-4">
          <Skeleton className="mx-auto h-6 w-14 rounded-full" />
        </td>
        <td className="px-6">
          <div className="flex justify-center gap-2">
            <Skeleton className="h-6.5 w-11 rounded-lg" />
            <Skeleton className="h-6.5 w-11 rounded-lg" />
          </div>
        </td>
      </tr>
    ))}
  </SkeletonGroup>
);

// Whole section, shown while the module's code downloads.
const UserTableSkeleton = () => (
  <>
    <SkeletonGroup className="mb-6 flex items-center justify-between">
      <SkeletonText className="h-7 w-44" />
      <Skeleton className="h-9 w-28 rounded-lg" />
    </SkeletonGroup>
    <div className="overflow-hidden rounded-lg border border-vgsgray/30 bg-vgswhite shadow-sm">
      <table className="w-full border-collapse">
        <thead>
          <tr className="h-10 bg-vgsgray/10">
            <th colSpan={5} className="border-b border-vgsblack/8" />
          </tr>
        </thead>
        <UserRowsSkeleton />
      </table>
    </div>
  </>
);

export default UserTableSkeleton;
