// src/components/admin/ReportsPanel.tsx
import { useState, useMemo, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { faFileExcel, faDownload, faBorderNone } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { saveAs } from "file-saver";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import ConfirmationBox from "../common/ConfirmationBox";
import Card from "../common/Card";
import { fadeInUp, staggerContainer } from "../common/animations";

import { getPresetRange } from "../reports/analyticsConfig";
import useReportData, { type MetricRow } from "../reports/useReportData";
import ReportFilterBar from "../reports/ReportFilterBar";
import ReportCharts from "../reports/ReportCharts";
import PayrollTable from "../reports/PayrollTable";
import KPICards from "../reports/KPICards";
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

interface ReportsPanelProps {
  token: string | null;
}

const ReportsPanel = ({ token }: ReportsPanelProps) => {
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

  const [isExporting, setIsExporting] = useState(false);
  const [showConfirmExport, setShowConfirmExport] = useState(false);

  const { data: usersData } = useQuery({
    queryKey: ["workgroup-users"],
    queryFn: () => api.getUsers(token, { limit: 1000 }),
    enabled: !!token,
  });

  const { data: metrics, isLoading } = useQuery<{ data?: MetricRow[] }>({
    queryKey: ["metrics", appliedFilters.dates, appliedFilters.user],
    queryFn: async () =>
      (await api.getMetrics(token, {
        startDate: appliedFilters.dates[0],
        endDate: appliedFilters.dates[1],
        userId: appliedFilters.user || null,
      })) as { data?: MetricRow[] },
    enabled: !!token,
  });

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
    appliedUser: appliedFilters.user,
    appliedStatus: appliedFilters.status,
    hiddenCats,
  });

  // Only force a width (and the scroll it implies) once the bars would be too
  // cramped; a typical team fits the card with no scrollbar.
  const chartMinWidth = useMemo(
    () => Math.max(chartData.length * 72, 480),
    [chartData.length],
  );

  const hasData = !isLoading && chartData.length > 0;

  return (
    <motion.div
      variants={staggerContainer(0.1)}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={fadeInUp}>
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
          onExport={() => setShowConfirmExport(true)}
          isLoading={isLoading}
        />
      </motion.div>

      <AnimatePresence mode="wait">
        {hasData ? (
          <motion.div
            key="report-body"
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="flex flex-col gap-6"
          >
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
          </motion.div>
        ) : isLoading ? (
          <motion.div
            key="loader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="h-24 animate-pulse bg-vgsgray/10" />
              ))}
            </div>
            <Card className="h-80 animate-pulse bg-vgsgray/10" />
          </motion.div>
        ) : !isLoading && metrics?.data?.length === 0 ? (
          <motion.div
            key="no-data"
            variants={fadeInUp}
            className="flex items-center justify-center gap-x-3 rounded-xl border border-dashed border-vgsgray py-20 text-vgsgray"
          >
            <FontAwesomeIcon icon={faBorderNone} />
            <span className="font-medium">No results found for this selection</span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <ConfirmationBox
        isOpen={showConfirmExport}
        onClose={() => setShowConfirmExport(false)}
        onConfirm={async () => {
          setIsExporting(true);
          try {
            const blob = await api.exportExcel(token, {
              startDate: appliedFilters.dates[0],
              endDate: appliedFilters.dates[1],
              userId: appliedFilters.user,
              status: appliedFilters.status,
            });
            saveAs(blob, `Team_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
            setShowConfirmExport(false);
          } catch (e) {
            console.error(e);
          } finally {
            setIsExporting(false);
          }
        }}
        loading={isExporting}
        icon={faFileExcel}
        title="Export detailed report"
        description="This will generate an Excel file with detailed logs for the active filters."
        confirmText="Download"
        variant="online"
        confirmIcon={faDownload}
      />
    </motion.div>
  );
};

export default ReportsPanel;
