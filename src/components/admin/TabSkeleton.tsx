// src/components/admin/TabSkeleton.tsx
import AttendanceSkeleton from "../dashboard/AttendanceSkeleton";
import StatusManagerSkeleton from "../dashboard/StatusManagerSkeleton";
import EventsSkeleton from "../events/EventsSkeleton";
import ReportsSkeleton from "../reports/ReportsSkeleton";
import ToolsSkeleton from "../tools/ToolsSkeleton";
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";
import ChatSkeleton from "./ChatSkeleton";
import FilterBarSkeleton from "./FilterBarSkeleton";
import HistorySkeleton from "./HistorySkeleton";
import NotificationsSkeleton from "./NotificationsSkeleton";
import StatusGridSkeleton from "./StatusGridSkeleton";
import UserTableSkeleton from "./UserTableSkeleton";

// Stand-in for the active tab while its code downloads; that tab already
// passed the permission filter.
const TabSkeleton = ({ tab }: { tab: string }) => {
  switch (tab) {
    case "my_status":
      return <StatusManagerSkeleton />;
    case "my_attendance":
      return <AttendanceSkeleton />;
    case "status":
      return (
        <>
          <FilterBarSkeleton showStatusFilter />
          <SkeletonGroup className="mb-5 flex h-10.5 items-center gap-4">
            <SkeletonText className="h-7 w-52" />
            <Skeleton className="h-9 w-20 rounded-lg" />
          </SkeletonGroup>
          <StatusGridSkeleton />
        </>
      );
    case "users":
      return (
        <>
          <FilterBarSkeleton />
          <UserTableSkeleton />
        </>
      );
    case "history":
      return (
        <>
          <FilterBarSkeleton showStatusFilter showDateFilter />
          <HistorySkeleton />
        </>
      );
    case "chat":
      return (
        <>
          <FilterBarSkeleton showStatusFilter />
          <ChatSkeleton />
        </>
      );
    case "notifications":
      return <NotificationsSkeleton />;
    case "events":
      return <EventsSkeleton />;
    case "reports":
      return <ReportsSkeleton />;
    case "tools":
      return <ToolsSkeleton />;
    default:
      return null;
  }
};

export default TabSkeleton;
