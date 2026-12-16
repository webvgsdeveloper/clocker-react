// src/components/dashboard/AttendanceSkeleton.tsx
import Card from "../common/Card";
import Skeleton, {
  SkeletonField,
  SkeletonGroup,
  SkeletonText,
} from "../common/Skeleton";
import { ChartSkeleton, KpiSkeleton } from "../reports/ReportsSkeleton";

const ChartHeading = () => (
  <>
    <SkeletonText className="h-6 w-40" />
    <SkeletonText className="mt-1 h-5 w-56" />
  </>
);

export const AttendanceBodySkeleton = ({ instant }: { instant?: boolean }) => (
  <SkeletonGroup instant={instant} className="space-y-6">
    <KpiSkeleton count={3} />
    <Card>
      <ChartHeading />
      <ChartSkeleton className="h-96" />
    </Card>
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <ChartHeading />
        <ChartSkeleton className="h-72" />
      </Card>
      <Card>
        <ChartHeading />
        <div className="mt-6 space-y-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-6.5 w-20 shrink-0 rounded-full" />
              <Skeleton className="h-1.5 flex-1 rounded-full" />
              <SkeletonText className="h-5 w-10 shrink-0" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  </SkeletonGroup>
);

// Whole section, shown while the module's code downloads.
const AttendanceSkeleton = () => (
  <div className="space-y-6">
    <SkeletonGroup>
      <Card>
        <div className="mb-4 flex flex-wrap gap-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-6 w-24 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
          <SkeletonField />
          <SkeletonField />
          <Skeleton className="h-9 rounded-lg" />
        </div>
      </Card>
    </SkeletonGroup>
    <AttendanceBodySkeleton />
  </div>
);

export default AttendanceSkeleton;
