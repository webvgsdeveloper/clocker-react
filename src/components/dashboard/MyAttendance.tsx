// src/components/dashboard/MyAttendance.tsx
import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart, AreaChart, type CustomTooltipProps } from "@tremor/react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import { STATUS_CONFIG } from "../layout/statusConfig";
import { fadeInUp, staggerContainer, STAGGER } from "../common/animations";
import { formatAxisValue } from "../reports/analyticsConfig";
import ChartTooltip from "../reports/AnalyticsTooltip";
import KPICards from "../reports/KPICards";
import ScrollableChartContainer from "../reports/ScrollableChartContainer";
import StatusLegend from "../reports/StatusLegend";
import Card from "../common/Card";
import {
  useAttendanceData,
  type AttendanceMetricsData,
} from "../../hooks/useAttendanceData";
import AttendanceFilterBar from "./AttendanceFilterBar";
import ChartCard from "./ChartCard";
import OverrateRanking from "./OverrateRanking";

type DateTuple = [Date | undefined, Date | undefined];

interface AppliedFilters {
  dates: DateTuple;
  status: string;
}

const PERIOD_DAYS = 7;
const attendanceContainer = staggerContainer(STAGGER);

const getDefaultDates = (): [Date, Date] => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = new Date();
  start.setDate(start.getDate() - PERIOD_DAYS);
  start.setHours(0, 0, 0, 0);
  return [start, end];
};

interface MyAttendanceProps {
  token: string | null;
}

const MyAttendance = ({ token }: MyAttendanceProps) => {
  const [dates, setDates] = useState<DateTuple>(getDefaultDates);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [hiddenCats, setHiddenCats] = useState<Set<string>>(new Set());
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>(() => ({
    dates: getDefaultDates(),
    status: "",
  }));

  const { data: metrics, isLoading } = useQuery<AttendanceMetricsData>({
    queryKey: ["my-metrics", appliedFilters.dates],
    queryFn: async () =>
      (await api.getMyStats(token, {
        startDate: appliedFilters.dates[0],
        endDate: appliedFilters.dates[1],
      })) as AttendanceMetricsData,
    enabled: !!token && !!appliedFilters.dates[0],
  });

  const handleSync = useCallback(
    () => setAppliedFilters({ dates, status: selectedStatus }),
    [dates, selectedStatus],
  );

  // Presets apply at once, keeping whatever status is already selected.
  const applyRange = useCallback(
    (range: [Date, Date]) => {
      setDates(range);
      setAppliedFilters({ dates: range, status: selectedStatus });
    },
    [selectedStatus],
  );

  const handleClearFilters = useCallback(() => {
    const defaultDates = getDefaultDates();
    setDates(defaultDates);
    setSelectedStatus("");
    setAppliedFilters({ dates: defaultDates, status: "" });
    setHiddenCats(new Set());
  }, []);

  const toggleCategory = useCallback((status: string) => {
    setHiddenCats((prev) => {
      const next = new Set(prev);
      if (next.has(status)) next.delete(status);
      else next.add(status);
      return next;
    });
  }, []);

  const { chartData, usageConfig, visibleStatuses, overrateByStatus } =
    useAttendanceData(metrics, appliedFilters.status, hiddenCats);

  const chartMinWidth = Math.max(chartData.length * 70, 600);
  const statusLabel = appliedFilters.status
    ? STATUS_CONFIG[appliedFilters.status]?.label?.toLowerCase()
    : "";
  const hasData = !isLoading && chartData.length > 0;

  const barChartProps = {
    className: "h-96",
    data: chartData,
    index: "date",
    stack: true,
    valueFormatter: (num: number) => formatAxisValue(num, false),
    customTooltip: (props: CustomTooltipProps) => <ChartTooltip {...props} />,
    showAnimation: true,
    showLegend: false,
    yAxisWidth: 65,
  };

  return (
    <motion.div
      variants={attendanceContainer}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      <motion.div variants={fadeInUp}>
        <AttendanceFilterBar
          dates={dates}
          setDates={setDates}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          onSync={handleSync}
          onApplyRange={applyRange}
          onClear={handleClearFilters}
          isLoading={isLoading}
        />
      </motion.div>

      {isLoading && (
        <p className="py-10 text-center text-sm text-vgsblack/60">
          Loading your records…
        </p>
      )}

      {!isLoading && chartData.length === 0 && (
        <Card className="py-12 text-center">
          <p className="text-base font-medium text-vgsblack">
            No records for this period
          </p>
          <p className="mt-1 text-sm text-vgsblack/60">
            Try a wider date range or clear the filters.
          </p>
        </Card>
      )}

      <AnimatePresence>
        {hasData && (
          <motion.div variants={fadeInUp}>
            <KPICards data={chartData} />
          </motion.div>
        )}
      </AnimatePresence>

      {hasData && (
        <>
          <motion.div variants={fadeInUp}>
            <ChartCard
              title="Time usage"
              legend={
                <StatusLegend
                  visibleStatuses={visibleStatuses}
                  hiddenCats={hiddenCats}
                  onToggle={toggleCategory}
                  appliedFilter={appliedFilters.status}
                />
              }
              subtitle={
                statusLabel
                  ? `Time on ${statusLabel}`
                  : "Distribution per status. Click a badge to hide it."
              }
            >
              <ScrollableChartContainer minWidth={chartMinWidth}>
                <BarChart
                  {...barChartProps}
                  categories={usageConfig.cats}
                  colors={usageConfig.cols}
                />
              </ScrollableChartContainer>
            </ChartCard>
          </motion.div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <motion.div variants={fadeInUp} className="min-w-0 lg:col-span-2">
              <ChartCard
                className="h-full"
                title="Worked hours (payroll)"
                subtitle="Hours worked per day"
              >
                <ScrollableChartContainer minWidth={chartMinWidth}>
                  <AreaChart
                    className="h-72"
                    data={chartData}
                    index="date"
                    categories={["Worked Hours"]}
                    colors={["green"]}
                    valueFormatter={(num) => formatAxisValue(num, true)}
                    customTooltip={(props) => <ChartTooltip {...props} isPayroll />}
                    showAnimation={true}
                    showLegend={false}
                    yAxisWidth={65}
                    curveType="monotone"
                  />
                </ScrollableChartContainer>
              </ChartCard>
            </motion.div>

            <motion.div variants={fadeInUp} className="min-w-0">
              <ChartCard
                className="h-full"
                title="Excess time"
                subtitle={
                  statusLabel
                    ? `Excess on ${statusLabel}`
                    : "Total excess per status, highest first"
                }
              >
                <OverrateRanking items={overrateByStatus} />
              </ChartCard>
            </motion.div>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default MyAttendance;
