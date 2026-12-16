// src/components/admin/NotificationsSkeleton.tsx
import Card from "../common/Card";
import Skeleton, {
  SkeletonField,
  SkeletonGroup,
  SkeletonText,
} from "../common/Skeleton";

const NotificationsSkeleton = () => (
  <SkeletonGroup className="grid grid-cols-1 gap-8 lg:grid-cols-2">
    <Card>
      <SkeletonText className="mb-6 h-6 w-44" />
      <div className="space-y-5">
        <div>
          <SkeletonText className="mb-2 h-5 w-32" />
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12 rounded-xl" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <SkeletonField />
          <SkeletonField />
        </div>
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </Card>
    <div className="flex flex-col gap-4">
      <SkeletonText className="h-6 w-32" />
      <Skeleton className="h-87.5 rounded-xl" />
      <SkeletonText className="h-6 w-44" />
      <Skeleton className="h-17 rounded-xl" />
    </div>
  </SkeletonGroup>
);

export default NotificationsSkeleton;
