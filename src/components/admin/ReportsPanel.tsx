// src/components/admin/ReportsPanel.tsx
import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { faBorderNone } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useDelayedFlag } from "../../hooks/useDelayedFlag";
import { SkeletonSwap } from "../common/Skeleton";

import { getPresetRange } from "../reports/analyticsConfig";
import useReportData, { type MetricRow } from "../reports/useReportData";
import ReportFilterBar from "../reports/ReportFilterBar";
import ReportCharts from "../reports/ReportCharts";
import PayrollTable from "../reports/PayrollTable";
import KPICards from "../reports/KPICards";
import { ReportBodySkeleton } from "../reports/ReportsSkeleton";
import type { ReportRow, Id, User } from "../../types";

const defaultRange = (): [Date, Date] => {
  const now = new Date();
  now.setHours(23, 59, 59, 999);
  const lastWeek = new Date();
  lastWeek.setDate(lastWeek.getDate() - 7);
  lastWeek.setHours(0, 0, 0, 0);
  return [lastWeek, now];
};

interface AppliedFilters {
  dates: [Date | undefined, Date | undefined];
  user: string | number;
  status: string;
}

interface MetricsResult {
  data?: MetricRow[];
  // User these metrics were requested for.
  user: string | number;
}

interface ReportsPanelProps {
  token: string | null;
}

const ReportsPanel = ({ token }: ReportsPanelProps) => {
  const { activeGroup } = useAuth();
  const [dates, setDates] = useState<[Date | undefined, Date | undefined]>(
    defaultRange,
  );
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [hiddenCats, setHiddenCats] = useState<Set<string>>(new Set());
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    dates: defaultRange(),
    user: "",
    status: "",
  });

  const { data: usersData } = useQuery({
    queryKey: ["workgroup-users", activeGroup?.id],
    queryFn: () => api.getUsers(token, { limit: 1000 }),
    enabled: !!token,
  });

  const {
    data: metrics,
    isLoading,
    isPlaceholderData,
  } = useQuery<MetricsResult>({
    queryKey: [
      "metrics",
      activeGroup?.id,
      appliedFilters.dates,
      appliedFilters.user,
    ],
    queryFn: async () => {
      const response = (await api.getMetrics(token, {
        startDate: appliedFilters.dates[0],
        endDate: appliedFilters.dates[1],
        userId: appliedFilters.user || null,
      })) as { data?: MetricRow[] };
      return { data: response.data, user: appliedFilters.user };
    },
    enabled: !!token,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === activeGroup?.id ? previous : undefined,
  });
  const isRefiltering = useDelayedFlag(isPlaceholderData);
  const showSkeleton = isLoading || isRefiltering;

  const handleSync = () => {
    setActivePreset(null);
    setAppliedFilters({ dates, user: selectedUser, status: selectedStatus });
  };

  const handlePreset = (key: string) => {
    const range = getPresetRange(key);
    setDates(range);
    setActivePreset(key);
    setAppliedFilters({ dates: range, user: selectedUser, status: selectedStatus });
  };

  const handleClearFilters = () => {
    const defaults = defaultRange();
    setDates(defaults);
    setSelectedUser("");
    setSelectedStatus("");
    setActivePreset(null);
    setHiddenCats(new Set());
    setAppliedFilters({ dates: defaults, user: "", status: "" });
  };

  // Drill-down: focus a single employee from the payroll table.
  const handleSelectEmployee = (row: ReportRow) => {
    const id =
      row.userId ??
      usersData?.users?.find((u: User) => u.nombre === row.fullName)?.user_id;
    if (!id) return;
    setSelectedUser(String(id));
    setAppliedFilters((prev) => ({ ...prev, user: id as Id }));
  };

  const toggleCategory = useCallback((status: string) => {
    setHiddenCats((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  }, []);

  const {
    chartData,
    usageConfig,
    overrateConfig,
    usageVisibleStatuses,
    overrateVisibleStatuses,
    isSingleUser,
  } = useReportData({
    metrics,
    // Follows the data on screen, not a selection that is still loading.
    appliedUser: metrics?.user ?? appliedFilters.user,
    appliedStatus: appliedFilters.status,
    hiddenCats,
  });

  // Only force min-width scrolling once bars would get cramped.
  const chartMinWidth = useMemo(
    () => Math.max(chartData.length * 72, 480),
    [chartData.length],
  );

  return (
    <div className="space-y-6">
      <ReportFilterBar
        dates={dates}
        setDates={setDates}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        selectedStatus={selectedStatus}
        setSelectedStatus={setSelectedStatus}
        users={usersData?.users}
        activePreset={activePreset ?? undefined}
        onPreset={handlePreset}
        onApply={handleSync}
        onClear={handleClearFilters}
        isLoading={showSkeleton}
      />

      <SkeletonSwap
        loading={showSkeleton}
        skeleton={
          <ReportBodySkeleton
            isSingleUser={!!appliedFilters.user}
            instant={isRefiltering}
          />
        }
      >
        {chartData.length > 0 ? (
          <div className="flex flex-col gap-6">
            <KPICards chartData={chartData} isSingleUser={isSingleUser} />
            <ReportCharts
              chartData={chartData}
              usageConfig={usageConfig}
              overrateConfig={overrateConfig}
              usageVisibleStatuses={usageVisibleStatuses}
              overrateVisibleStatuses={overrateVisibleStatuses}
              hiddenCats={hiddenCats}
              onToggleCategory={toggleCategory}
              isSingleUser={isSingleUser}
              chartMinWidth={chartMinWidth}
            />
            {!isSingleUser && (
              <PayrollTable rows={chartData} onSelectEmployee={handleSelectEmployee} />
            )}
          </div>
        ) : metrics?.data?.length === 0 ? (
          <div className="flex items-center justify-center gap-x-3 rounded-xl border border-dashed border-vgsgray py-20 text-vgsgray">
            <FontAwesomeIcon icon={faBorderNone} />
            <span className="font-medium">No results found for this selection</span>
          </div>
        ) : null}
      </SkeletonSwap>
    </div>
  );
};

export default ReportsPanel;
