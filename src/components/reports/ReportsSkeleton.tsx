// src/components/reports/ReportsSkeleton.tsx
import Card from "../common/Card";
import Skeleton, {
  SkeletonField,
  SkeletonGroup,
  SkeletonText,
} from "../common/Skeleton";

export const KpiSkeleton = ({ count }: { count: 3 | 4 }) => (
  <div
    className={`mb-6 grid grid-cols-2 gap-4 ${
      count === 4 ? "lg:grid-cols-4" : "sm:grid-cols-3"
    }`}
  >
    {Array.from({ length: count }, (_, i) => (
      <Card key={i} className="p-5!">
        <SkeletonText className="h-5 w-28" />
        <SkeletonText className="mt-1 h-8 w-20" />
        {count === 4 && <SkeletonText className="mt-1 h-5 w-16" />}
      </Card>
    ))}
  </div>
);

const BARS = ["h-1/2", "h-4/5", "h-2/3", "h-full", "h-3/5", "h-3/4", "h-2/5"];

export const ChartSkeleton = ({
  className = "h-80",
}: {
  className?: string;
}) => (
  <div className="mt-6 pb-4">
    <div
      className={`flex items-end gap-4 border-b border-vgsblack/8 px-4 sm:gap-8 ${className}`}
    >
      {BARS.map((height, i) => (
        <Skeleton key={i} className={`flex-1 rounded-b-none ${height}`} />
      ))}
    </div>
  </div>
);

interface ReportBodySkeletonProps {
  isSingleUser?: boolean;
  instant?: boolean;
}

export const ReportBodySkeleton = ({
  isSingleUser,
  instant,
}: ReportBodySkeletonProps) => (
  <SkeletonGroup instant={instant} className="flex flex-col gap-6">
    <KpiSkeleton count={isSingleUser ? 3 : 4} />
    <div
      className={`grid grid-cols-1 gap-6 ${isSingleUser ? "lg:grid-cols-2" : ""}`}
    >
      {Array.from({ length: isSingleUser ? 2 : 1 }, (_, i) => (
        <Card key={i} className="border-vgsgray">
          <SkeletonText className="h-7 w-32" />
          <SkeletonText className="mt-1 h-6 w-48" />
          <ChartSkeleton />
        </Card>
      ))}
    </div>
    <Card className="border-vgsgray px-6 py-4">
      <SkeletonText className="h-7 w-52" />
      <SkeletonText className="mt-1 h-6 w-32" />
      <ChartSkeleton className="mt-6 h-80" />
    </Card>
    {!isSingleUser && (
      <Card className="overflow-hidden border-vgsgray px-0 py-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <SkeletonText className="h-7 w-44" />
          <Skeleton className="h-8.5 w-56 rounded-lg" />
        </div>
        <div className="h-10 border-b border-vgsblack/8 bg-vgsgray/10" />
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="flex h-10.25 items-center justify-between gap-4 border-b border-vgsblack/5 px-4"
          >
            <SkeletonText className="h-5 w-32" />
            <SkeletonText className="h-5 w-12" />
            <SkeletonText className="h-5 w-12" />
            <SkeletonText className="h-5 w-12" />
          </div>
        ))}
      </Card>
    )}
  </SkeletonGroup>
);

// Whole section, shown while the module's code downloads.
const ReportsSkeleton = () => (
  <div className="space-y-6">
    <SkeletonGroup className="flex flex-wrap items-end gap-4 rounded-lg border border-vgsgray/50 bg-vgswhite p-4 shadow-sm">
      <SkeletonField className="w-full sm:min-w-60 sm:flex-1" />
      <SkeletonField className="w-full sm:w-44" />
      <SkeletonField className="w-full sm:w-44" />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
      <div className="flex w-full gap-1.5 border-t border-vgsgray/40 pt-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-6 w-20 rounded-lg" />
        ))}
      </div>
    </SkeletonGroup>
    <ReportBodySkeleton />
  </div>
);

export default ReportsSkeleton;
