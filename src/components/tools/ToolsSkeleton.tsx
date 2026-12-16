import { useAuth } from "../../contexts/AuthContext";
import Card from "../common/Card";
import Skeleton, {
  SkeletonField,
  SkeletonGroup,
  SkeletonText,
} from "../common/Skeleton";

const CardHeading = () => (
  <>
    <SkeletonText className="h-6 w-36" />
    <SkeletonText className="mt-1 mb-6 h-5 w-80" />
  </>
);

const ExportCardSkeleton = () => (
  <Card>
    <CardHeading />
    <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]">
      <SkeletonField />
      <SkeletonField />
      <SkeletonField />
      <Skeleton className="h-10.5 w-39 rounded-lg" />
    </div>
  </Card>
);

const DeleteCardSkeleton = () => (
  <Card className="h-full">
    <CardHeading />
    <div className="mb-6 grid gap-4 sm:grid-cols-2">
      <SkeletonField />
      <SkeletonField />
    </div>
    <Skeleton className="h-9 w-full rounded-lg sm:w-40" />
  </Card>
);

// Same permission checks as ToolsPanel.
const ToolsSkeleton = () => {
  const { can } = useAuth();

  return (
    <SkeletonGroup className="flex flex-col gap-6 pb-16 sm:pb-0 xl:flex-row xl:flex-wrap">
      {can("View Stats") && (
        <div className="xl:w-full">
          <ExportCardSkeleton />
        </div>
      )}
      {can("Manage History") && (
        <div className="xl:flex-1">
          <DeleteCardSkeleton />
        </div>
      )}
      {can("Delete Notifications") && (
        <div className="xl:flex-1">
          <DeleteCardSkeleton />
        </div>
      )}
    </SkeletonGroup>
  );
};

export default ToolsSkeleton;
