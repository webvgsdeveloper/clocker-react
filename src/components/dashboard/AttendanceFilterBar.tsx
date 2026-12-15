// src/components/dashboard/AttendanceFilterBar.tsx
import { faFilter, faCalendarDays, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { STATUS_CONFIG } from "../layout/statusConfig";
import { RELEVANT_STATUSES } from "../reports/analyticsConfig";
import DateRangePicker from "../common/DateRangePicker";
import Input from "../common/Input";
import Button from "../common/Button";
import Card from "../common/Card";

const buildRange = (shiftStart: (d: Date) => Date): [Date, Date] => {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  const start = shiftStart(new Date());
  start.setHours(0, 0, 0, 0);
  return [start, end];
};

const RANGE_PRESETS: { label: string; getRange: () => [Date, Date] }[] = [
  {
    label: "Last 7 days",
    getRange: () => buildRange((d) => (d.setDate(d.getDate() - 7), d)),
  },
  {
    label: "Last 30 days",
    getRange: () => buildRange((d) => (d.setDate(d.getDate() - 30), d)),
  },
  {
    label: "This month",
    getRange: () => buildRange((d) => (d.setDate(1), d)),
  },
];

interface AttendanceFilterBarProps {
  dates: (Date | null | undefined)[];
  setDates: (range: [Date | undefined, Date | undefined]) => void;
  selectedStatus: string;
  setSelectedStatus: (value: string) => void;
  onSync: () => void;
  onApplyRange: (range: [Date, Date]) => void;
  onClear: () => void;
  isLoading?: boolean;
}

const AttendanceFilterBar = ({
  dates,
  setDates,
  selectedStatus,
  setSelectedStatus,
  onSync,
  onApplyRange,
  onClear,
  isLoading,
}: AttendanceFilterBarProps) => (
  <Card>
    <div className="mb-4 flex flex-wrap gap-2">
      {RANGE_PRESETS.map((preset) => (
        <Button
          key={preset.label}
          size="xs"
          variant="gray"
          onClick={() => onApplyRange(preset.getRange())}
        >
          {preset.label}
        </Button>
      ))}
    </div>
    <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-3">
      <DateRangePicker
        label="Period"
        icon={faCalendarDays}
        animate={false}
        startDate={dates[0]}
        endDate={dates[1]}
        onChange={setDates}
      />
      <Input
        type="select"
        label="Status"
        icon={faFilter}
        value={selectedStatus}
        onChange={(e) => setSelectedStatus(e.target.value)}
      >
        <option value="">All statuses</option>
        {RELEVANT_STATUSES.map((st) => (
          <option key={st} value={st}>
            {STATUS_CONFIG[st]?.label || st}
          </option>
        ))}
      </Input>
      <div className="flex gap-2">
        <Button
          variant="blue"
          onClick={onSync}
          disabled={isLoading}
          className="flex-1"
        >
          Apply
        </Button>
        <Button
          variant="transparent"
          icon={faRotateLeft}
          onClick={onClear}
          className="text-vgsblack/60"
        >
          Reset
        </Button>
      </div>
    </div>
  </Card>
);

export default AttendanceFilterBar;
