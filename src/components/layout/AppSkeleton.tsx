// src/components/layout/AppSkeleton.tsx
import { useAuth } from "../../contexts/AuthContext";
import {
  SIDEBAR_STORAGE_KEY,
  usePersistentState,
} from "../../hooks/usePersistentState";
import Skeleton, { SkeletonGroup, SkeletonText } from "../common/Skeleton";
import StatusManagerSkeleton from "../dashboard/StatusManagerSkeleton";

// Shell frame shown while the dashboard code downloads. Navigation stays
// neutral, so it never hints at sections the user cannot open.
const AppSkeleton = () => {
  const { can } = useAuth();
  const [collapsed] = usePersistentState(SIDEBAR_STORAGE_KEY, false);

  return (
    <div className="min-h-screen bg-vgsgray/10" aria-busy="true">
      <span role="status" className="sr-only">
        Loading
      </span>
      <aside
        className={`fixed inset-y-0 left-0 hidden flex-col border-r border-vgsblack/8 bg-vgswhite lg:flex ${
          collapsed ? "w-16" : "w-64"
        }`}
      >
        <div className="h-14 shrink-0 border-b border-vgsblack/8" />
        <SkeletonGroup className="p-3">
          <Skeleton className="h-9 w-full rounded-lg" />
          <div className="mt-4 space-y-0.5">
            {Array.from({ length: 5 }, (_, i) => (
              <div
                key={i}
                className={`flex h-9 items-center gap-3 ${
                  collapsed ? "justify-center" : "px-3"
                }`}
              >
                <Skeleton className="h-4 w-5 shrink-0" />
                {!collapsed && <SkeletonText className="h-5 w-28" />}
              </div>
            ))}
          </div>
        </SkeletonGroup>
      </aside>
      <div className={collapsed ? "lg:pl-16" : "lg:pl-64"}>
        <div className="h-14 border-b border-vgsblack/8 bg-vgswhite" />
        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
          {can("Update Status") && <StatusManagerSkeleton />}
        </main>
      </div>
    </div>
  );
};

export default AppSkeleton;
