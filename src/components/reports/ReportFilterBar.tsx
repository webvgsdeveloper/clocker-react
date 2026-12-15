// src/components/reports/ReportFilterBar.tsx
import {
  faFileExcel,
  faUser,
  faFilter,
  faBroom,
  faCalendarDays,
} from "@fortawesome/free-solid-svg-icons";
import { STATUS_CONFIG } from "../layout/statusConfig";
import DateRangePicker from "../common/DateRangePicker";
import Button from "../common/Button";
import Input from "../common/Input";
import { shortenName } from "../../utils/formatters";
import { RELEVANT_STATUSES, DATE_PRESETS } from "./analyticsConfig";
import type { User } from "../../types";

interface ReportFilterBarProps {
  dates: (Date | null | undefined)[];
  setDates: (range: [Date | undefined, Date | undefined]) => void;
  selectedUser: string;
  setSelectedUser: (value: string) => void;
  selectedStatus: string;
  setSelectedStatus: (value: string) => void;
  users?: User[];
  activePreset?: string;
  onPreset: (key: string) => void;
  onApply: () => void;
  onClear: () => void;
  onExport: () => void;
  isLoading?: boolean;
}

// Filters + quick date presets. Mirrors the shared admin FilterBar shell so it
// lines up with Real-Time / Users List. The parent owns the draft state and the
// apply/export/clear actions; this component is presentational.
const ReportFilterBar = ({
  dates,
  setDates,
  selectedUser,
  setSelectedUser,
  selectedStatus,
  setSelectedStatus,
  users,
  activePreset,
  onPreset,
  onApply,
  onClear,
  onExport,
  isLoading,
}: ReportFilterBarProps) => (
  <section
    className="bg-vgswhite p-4 rounded-lg shadow-sm border border-vgsgray/50 flex flex-wrap gap-4 items-end"
    aria-label="Report filters"
  >
    <div className="w-full sm:flex-1 sm:min-w-60">
      <DateRangePicker
        label="Date range"
        icon={faCalendarDays}
        startDate={dates[0]}
        endDate={dates[1]}
        onChange={setDates}
        animate={false}
      />
    </div>

    <div className="w-full sm:w-44">
      <Input
        type="select"
        label="Filter by user"
        icon={faUser}
        value={selectedUser}
        onChange={(e) => setSelectedUser(e.target.value)}
        animate={false}
      >
        <option value="">All users</option>
        {users?.map((u) => (
          <option key={u.user_id} value={u.user_id}>
            {shortenName(u.nombre)}
          </option>
        ))}
      </Input>
    </div>

    <div className="w-full sm:w-44">
      <Input
        type="select"
        label="Filter by status"
        icon={faFilter}
        value={selectedStatus}
        onChange={(e) => setSelectedStatus(e.target.value)}
        animate={false}
      >
        <option value="">All statuses</option>
        {RELEVANT_STATUSES.map((st) => (
          <option key={st} value={st}>
            {STATUS_CONFIG[st]?.label || st}
          </option>
        ))}
      </Input>
    </div>

    <div className="flex flex-wrap gap-2">
      <Button
        variant="blue"
        icon={faFilter}
        onClick={onApply}
        disabled={isLoading}
        title="Apply filters"
        animation="shrink"
      >
        Filter
      </Button>
      <Button
        variant="green"
        icon={faFileExcel}
        onClick={onExport}
        title="Export to Excel"
        animation="shrink"
      >
        Export
      </Button>
      <Button
        variant="transparent"
        className="text-vgsblack/60"
        icon={faBroom}
        onClick={onClear}
        title="Clear filters"
        animation="shrink"
      >
        Reset
      </Button>
    </div>

    <div className="w-full flex flex-wrap items-center gap-1.5 border-t border-vgsgray/40 pt-3">
      <span className="mr-1 text-xs font-medium text-vgsblack/50">
        Quick range
      </span>
      {DATE_PRESETS.map((p) => (
        <button
          key={p.key}
          type="button"
          onClick={() => onPreset(p.key)}
          className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
            activePreset === p.key
              ? "bg-vgsdarkblue text-vgswhite"
              : "bg-vgsgray/15 text-vgsblack/70 hover:bg-vgsgray/30"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  </section>
);

export default ReportFilterBar;
