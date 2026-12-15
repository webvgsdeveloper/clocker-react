// src/components/reports/ReportCharts.tsx
import { BarChart, AreaChart, Title, Subtitle } from "@tremor/react";
import { faHourglassHalf, faAlarmClock } from "@fortawesome/free-solid-svg-icons";
import Card from "../common/Card";
import Badge from "../common/Badge";
import StatusBadge from "../common/StatusBadge";
import { formatAxisValue } from "./analyticsConfig";
import ScrollableChartContainer from "./ScrollableChartContainer";
import EmptyChartState from "./EmptyChartState";
import CustomTooltip from "./AnalyticsTooltip";
import StatusLegend from "./StatusLegend";
import type { ChartSeriesConfig, ReportRow } from "../../types/reports.types";

const chartTitle = "text-vgsblack font-medium";

interface ReportChartsProps {
  chartData: ReportRow[];
  usageConfig: ChartSeriesConfig;
  overrateConfig: ChartSeriesConfig;
  usageVisibleStatuses: string[];
  overrateVisibleStatuses: string[];
  hiddenCats: Set<string>;
  onToggleCategory: (status: string) => void;
  isSingleUser?: boolean;
  chartMinWidth?: number;
}

// Usage, overrate and worked-hours charts. Presentational: the parent owns the
// data and the legend toggle state.
const ReportCharts = ({
  chartData,
  usageConfig,
  overrateConfig,
  usageVisibleStatuses,
  overrateVisibleStatuses,
  hiddenCats,
  onToggleCategory,
  isSingleUser,
  chartMinWidth,
}: ReportChartsProps) => (
  <div className="flex flex-col gap-6">
    <div
      className={`grid grid-cols-1 ${isSingleUser ? "lg:grid-cols-2" : "lg:grid-cols-1"} gap-6`}
    >
      {isSingleUser && (
        <Card className="border border-vgsgray overflow-hidden h-full">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 w-full overflow-hidden">
              <div className="shrink-0 flex items-center gap-2">
                <Badge icon={faHourglassHalf} variant="blue" outline size="md" />
                <Title className={chartTitle}>Time usage</Title>
              </div>
              {usageVisibleStatuses.length > 0 && (
                <StatusLegend
                  visibleStatuses={usageVisibleStatuses}
                  hiddenCats={hiddenCats}
                  onToggle={onToggleCategory}
                />
              )}
            </div>
            <Subtitle>Distribution per status</Subtitle>
          </div>
          {usageVisibleStatuses.length > 0 ? (
            <ScrollableChartContainer minWidth={chartMinWidth}>
              <BarChart
                className="h-80"
                data={chartData}
                index="index"
                categories={usageConfig.cats}
                colors={usageConfig.cols}
                stack={true}
                valueFormatter={(num) => formatAxisValue(num, false)}
                customTooltip={CustomTooltip}
                showAnimation={true}
                showLegend={false}
                yAxisWidth={75}
              />
            </ScrollableChartContainer>
          ) : (
            <EmptyChartState message="No auxiliary status usage recorded" />
          )}
        </Card>
      )}

      <Card className="border border-vgsgray overflow-hidden h-full">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 w-full overflow-hidden">
            <div className="shrink-0 flex items-center gap-2">
              <Badge icon={faAlarmClock} variant="red" outline size="md" />
              <Title className={chartTitle}>Overrate</Title>
            </div>
            {overrateVisibleStatuses.length > 0 && (
              <StatusLegend
                visibleStatuses={overrateVisibleStatuses}
                hiddenCats={hiddenCats}
                onToggle={onToggleCategory}
              />
            )}
          </div>
          <Subtitle>
            {isSingleUser
              ? `Excess time taken for ${chartData[0]?.fullName || "user"}`
              : "Excess time taken per user"}
          </Subtitle>
        </div>
        {overrateVisibleStatuses.length > 0 ? (
          <ScrollableChartContainer minWidth={chartMinWidth}>
            <BarChart
              className="h-80"
              data={chartData}
              index="index"
              categories={overrateConfig.cats}
              colors={overrateConfig.cols}
              stack={true}
              valueFormatter={(num) => formatAxisValue(num, false)}
              customTooltip={CustomTooltip}
              showAnimation={true}
              showLegend={false}
              yAxisWidth={75}
            />
          </ScrollableChartContainer>
        ) : (
          <EmptyChartState message="No overrate found" />
        )}
      </Card>
    </div>

    <Card className="border border-vgsgray overflow-hidden px-6 py-4">
      <div className="flex items-center gap-2 mb-1">
        <StatusBadge status="online" />
        <Title className={chartTitle}>Worked hours (payroll)</Title>
      </div>
      <Subtitle>
        {isSingleUser
          ? `Work time for ${chartData[0]?.fullName || "user"}`
          : "Work time per user"}
      </Subtitle>
      {chartData.some((d) => (d["Worked Hours"] || 0) > 0) ? (
        <ScrollableChartContainer minWidth={chartMinWidth}>
          {isSingleUser ? (
            <AreaChart
              className="h-80 mt-6"
              data={chartData}
              index="index"
              categories={["Worked Hours"]}
              colors={["green"]}
              valueFormatter={(num) => formatAxisValue(num, true)}
              customTooltip={(props) => <CustomTooltip {...props} isPayroll />}
              showAnimation={true}
              showLegend={false}
              yAxisWidth={75}
              curveType="monotone"
            />
          ) : (
            <BarChart
              className="h-80 mt-6"
              data={chartData}
              index="index"
              categories={["Worked Hours"]}
              colors={["green"]}
              valueFormatter={(num) => formatAxisValue(num, true)}
              customTooltip={(props) => <CustomTooltip {...props} isPayroll />}
              showAnimation={true}
              showLegend={false}
              yAxisWidth={75}
            />
          )}
        </ScrollableChartContainer>
      ) : (
        <EmptyChartState message="No worked hours recorded for this selection" />
      )}
    </Card>
  </div>
);

export default ReportCharts;
