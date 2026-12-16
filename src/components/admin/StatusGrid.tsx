// src/components/admin/StatusGrid.tsx
import { memo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import { pageVariants } from "../common/animations";
import { SkeletonSwap } from "../common/Skeleton";
import UserTimelineModal from "../dashboard/UserTimelineModal";
import UserStatusCard from "./UserStatusCard";
import StatusGridSkeleton from "./StatusGridSkeleton";
import StatusTable from "./StatusTable";
import ViewToggle from "./ViewToggle";
import type { AdminStatusUser } from "../../types";

interface SortState {
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

interface StatusGridProps {
  users: AdminStatusUser[];
  isLoading?: boolean;
  isRefiltering?: boolean;
  lastUpdate?: string | number | Date | null;
  sorting?: SortState | null;
  onSort: (column: string) => void;
}

const StatusGrid = memo(
  ({
    users,
    isLoading = false,
    isRefiltering = false,
    lastUpdate,
    sorting,
    onSort,
  }: StatusGridProps) => {
    const { token } = useAuth();
    const [selectedUser, setSelectedUser] = useState<AdminStatusUser | null>(
      null,
    );
    const [viewMode, setViewMode] = useState("grid");

    // Hide admins in Real Time; server pagination means pages with admins show fewer items.
    const visibleUsers = users.filter((u) => u.rol !== "administrator");

    const formattedSync = lastUpdate
      ? new Date(lastUpdate).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : "Never";

    return (
      <section className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h2 className="text-xl font-medium text-vgsblack">
              Users real-time status
            </h2>
            <ViewToggle value={viewMode} onChange={setViewMode} />
          </div>
          <p className="text-xs text-vgsblack/60">
            Last sync: <time className="tabular-nums">{formattedSync}</time>
          </p>
        </header>

        <SkeletonSwap
          className="min-h-100"
          loading={isLoading || isRefiltering}
          skeleton={
            <StatusGridSkeleton
              view={viewMode}
              count={visibleUsers.length}
              instant={isRefiltering}
            />
          }
        >
          {visibleUsers.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-vgsgray/40 bg-vgsgray/10 py-12 text-center text-vgsblack">
              <p className="font-medium">No users found</p>
            </div>
          ) : (
            // Only switching views animates; loaded data is faded in by SkeletonSwap.
            <AnimatePresence mode="popLayout" initial={false}>
              {viewMode === "grid" ? (
                <motion.ul
                  key="grid"
                  variants={pageVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {visibleUsers.map((user) => (
                    <UserStatusCard
                      key={user.user_id}
                      user={user}
                      onClick={setSelectedUser}
                    />
                  ))}
                </motion.ul>
              ) : (
                <motion.div
                  key="table"
                  variants={pageVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                >
                  <StatusTable
                    users={visibleUsers}
                    sorting={sorting}
                    onSort={onSort}
                    onSelect={setSelectedUser}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </SkeletonSwap>

        <AnimatePresence>
          {selectedUser && (
            <UserTimelineModal
              key="user-timeline"
              user={selectedUser}
              token={token}
              onClose={() => setSelectedUser(null)}
            />
          )}
        </AnimatePresence>
      </section>
    );
  },
);

StatusGrid.displayName = "StatusGrid";

export default StatusGrid;
