// src/components/admin/Dashboard.tsx
import { lazy, Suspense, useCallback, useState } from "react";
import { motion } from "framer-motion";
import {
  faUserPlus,
  faTimeline,
  faUser,
  faClockRotateLeft,
  faUserClock,
  faComments,
  faBell,
  faChartLine,
  faCircleNotch,
  faBusinessTime,
  faCalendarDays,
  faScrewdriverWrench,
} from "@fortawesome/free-solid-svg-icons";
import { useDashboard, type DashboardTab } from "../../hooks/useDashboard";
import type { AdminStatusUser } from "../../types";
import Sidebar from "../layout/Sidebar";
import TopBar from "../layout/TopBar";
import { MyStatusProvider } from "../../contexts/MyStatusContext";
import { usePersistentState } from "../../hooks/usePersistentState";
import Badge from "../common/Badge";
import Button from "../common/Button";
import Pagination from "../common/Pagination";
import { fadeInUp } from "../common/animations";

const StatusManager = lazy(() => import("../dashboard/StatusManager"));
const MyAttendance = lazy(() => import("../dashboard/MyAttendance"));
const UserTable = lazy(() => import("./UserTable"));
const UserForm = lazy(() => import("./UserForm"));
const StatusGrid = lazy(() => import("./StatusGrid"));
const HistoryPanel = lazy(() => import("./HistoryPanel"));
const ChatPanel = lazy(() => import("./ChatPanel"));
const NotificationsPanel = lazy(() => import("./NotificationsPanel"));
const ReportsPanel = lazy(() => import("./ReportsPanel"));
const ToolsPanel = lazy(() => import("./ToolsPanel"));
const EventsPanel = lazy(() => import("../events/EventsPanel"));
const FilterBar = lazy(() => import("./FilterBar"));

const TabLoader = () => (
  <div className="flex items-center justify-center py-12 text-vgsgray">
    <Badge
        variant="blue"
        size="lg"
        icon={faCircleNotch}
        className="relative z-10 [&>svg]:animate-spin px-5 py-2 border border-vgsdarkblue/10"
      >
        Loading
      </Badge>
  </div>
);

const ALL_TABS: DashboardTab[] = [
  {
    id: "my_status",
    label: "My Status",
    icon: faUserClock,
    perm: "Update Status",
    group: "personal",
  },
  {
    id: "my_attendance",
    label: "My Attendance",
    icon: faBusinessTime,
    perm: "Update Status",
    group: "personal",
  },
  {
    id: "status",
    label: "Real-Time",
    icon: faTimeline,
    perm: "Manage Users",
    group: "team",
  },
  {
    id: "users",
    label: "Users List",
    icon: faUser,
    perm: "Edit Users",
    group: "team",
  },
  {
    id: "history",
    label: "History",
    icon: faClockRotateLeft,
    perm: "View History",
    group: "team",
  },
  { id: "chat", label: "Chat", icon: faComments, perm: "Chat", group: "team" },
  {
    id: "notifications",
    label: "Notifications",
    icon: faBell,
    perm: "Send Custom Notifications",
    group: "team",
  },
  {
    id: "events",
    label: "Events",
    icon: faCalendarDays,
    perm: ["Update Status", "Create Events", "create_events"],
    group: "team",
  },
  {
    id: "reports",
    label: "Stats & Payroll",
    icon: faChartLine,
    perm: "View Stats",
    group: "reports",
  },
  {
    id: "tools",
    label: "Tools",
    icon: faScrewdriverWrench,
    perm: ["View Stats", "Manage History", "Delete Notifications"],
    group: "reports",
  },
];

const SIDEBAR_STORAGE_KEY = "clocker.sidebarCollapsed";

const AdminDashboard = () => {
  const {
    user,
    token,
    users,
    loading,
    showUserForm,
    setShowUserForm,
    editingUser,
    setEditingUser,
    activeTab,
    setActiveTab,
    lastUpdate,
    currentPage,
    setCurrentPage,
    meta,
    filters,
    setFilters,
    debouncedFilters,
    allowedTabs,
    handleCreateUser,
    handleDeleteUser,
    handleEditUser,
    sorting,
    handleSort,
  } = useDashboard(ALL_TABS);

  const currentTab = activeTab ?? "";
  const needsFilterBar = ["status", "users", "chat"].includes(currentTab);
  const needsPagination = ["status", "users"].includes(currentTab);
  const showStatusFilter = ["status", "chat"].includes(currentTab);

  const handleTabChange = useCallback(
    (tabId: string) => {
      setActiveTab(tabId);
      setCurrentPage(1);
    },
    [setActiveTab, setCurrentPage],
  );

  const handleFilterChange = useCallback(
    (k: string, v: string | Date | null | undefined) => {
      setFilters((prev) => ({ ...prev, [k]: v }) as typeof prev);
    },
    [setFilters],
  );

  const handleClearFilters = useCallback(() => {
    setFilters({
      nombre: "",
      cedula: "",
      estado: "",
      fechaInicio: null,
      fechaFin: null,
    });
  }, [setFilters]);

  const [sidebarCollapsed, setSidebarCollapsed] = usePersistentState(
    SIDEBAR_STORAGE_KEY,
    false,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = useCallback(() => setMobileMenuOpen(false), []);
  const toggleSidebar = useCallback(
    () => setSidebarCollapsed((collapsed) => !collapsed),
    [setSidebarCollapsed],
  );

  const activeLabel = allowedTabs.find((tab) => tab.id === activeTab)?.label;

  return (
    <MyStatusProvider>
      <div className="min-h-screen bg-vgsgray/10">
        <Sidebar
          tabs={allowedTabs}
          activeTab={currentTab}
          onTabChange={handleTabChange}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={toggleSidebar}
          mobileOpen={mobileMenuOpen}
          onMobileClose={closeMobileMenu}
        />
        <div
          className={`transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarCollapsed ? "lg:pl-16" : "lg:pl-64"
          }`}
        >
          <TopBar
            title={activeLabel}
            onMenuClick={() => setMobileMenuOpen(true)}
          />
          <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <Suspense fallback={<TabLoader />}>
          <motion.div
            key={activeTab}
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
          >
            {needsFilterBar && (
              <FilterBar
                filters={filters}
                onFilterChange={handleFilterChange}
                onClear={handleClearFilters}
                showStatusFilter={showStatusFilter}
              />
            )}
            <section role="tabpanel">
              {activeTab === "my_status" && <StatusManager />}

              {activeTab === "status" &&
                (loading ? (
                  <div className="text-center py-12 text-vgsgray">
                    Synchronizing...
                  </div>
                ) : (
                  <StatusGrid
                    users={users as AdminStatusUser[]}
                    lastUpdate={lastUpdate}
                    currentPage={currentPage}
                    sorting={sorting}
                    onSort={handleSort}
                  />
                ))}
              {activeTab === "my_attendance" && <MyAttendance token={token} />}
              {activeTab === "users" && (
                <div>
                  <header className="mb-6 flex justify-between items-center">
                    <h2 className="text-xl font-medium text-vgsblack">
                      User Administration
                    </h2>
                    <Button
                      onClick={() => {
                        setEditingUser(null);
                        setShowUserForm(true);
                      }}
                      variant="blue"
                      animation="shrink"
                      icon={faUserPlus}
                    >
                      New User
                    </Button>
                  </header>
                  {loading ? (
                    <div className="text-center py-12 text-vgsgray">
                      Loading directory...
                    </div>
                  ) : (
                    <UserTable
                      users={users}
                      onDelete={handleDeleteUser}
                      onEdit={handleEditUser}
                      sorting={sorting}
                      onSort={handleSort}
                    />
                  )}
                </div>
              )}
              {activeTab === "history" && <HistoryPanel token={token} />}
              {activeTab === "chat" && (
                <ChatPanel
                  token={token}
                  currentUser={user}
                  filters={debouncedFilters}
                />
              )}
              {activeTab === "notifications" && (
                <NotificationsPanel token={token} />
              )}
              {activeTab === "events" && <EventsPanel />}
              {activeTab === "reports" && <ReportsPanel token={token} />}
              {activeTab === "tools" && <ToolsPanel token={token} />}
            </section>
            {needsPagination && (
              <footer className="mt-6">
                <Pagination
                  currentPage={currentPage}
                  totalPages={meta.total_pages || 1}
                  onPageChange={setCurrentPage}
                  totalRecords={meta.total_records}
                  currentCount={users.length}
                  unit="users"
                />
              </footer>
            )}
          </motion.div>
        </Suspense>
        {showUserForm && (
          <Suspense fallback={null}>
            <div className="fixed inset-0 z-50 overflow-y-auto">
              <UserForm
                onSubmit={handleCreateUser}
                onClose={() => {
                  setShowUserForm(false);
                  setEditingUser(null);
                }}
                initialData={editingUser}
              />
            </div>
          </Suspense>
        )}
          </main>
        </div>
      </div>
    </MyStatusProvider>
  );
};

export default AdminDashboard;
