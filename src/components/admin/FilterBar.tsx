//components/admin/FilterBar.tsx
import { memo } from "react";
import { STATUS_CONFIG } from "../layout/statusConfig";
import Input from "../common/Input";
import Button from "../common/Button";
import DateRangePicker from "../common/DateRangePicker";
import {
  faRotateLeft,
  faMagnifyingGlass,
  faIdBadge,
  faCalendarDays,
  faFilter,
} from "@fortawesome/free-solid-svg-icons";

export interface AdminFilterState {
  nombre?: string;
  cedula?: string;
  estado?: string;
  fechaInicio?: Date | null;
  fechaFin?: Date | null;
}

interface FilterBarProps {
  filters: AdminFilterState;
  onFilterChange: (
    field: string,
    value: string | Date | null | undefined,
  ) => void;
  onClear: () => void;
  showStatusFilter?: boolean;
  showDateFilter?: boolean;
}

/**
 * FilterBar Component
 */
const FilterBar = memo(
  ({
    filters,
    onFilterChange,
    onClear,
    showStatusFilter = true,
    showDateFilter = false,
  }: FilterBarProps) => {
    const handleDateChange = (dates: [Date | undefined, Date | undefined]) => {
      const [start, end] = dates;
      onFilterChange("fechaInicio", start);
      onFilterChange("fechaFin", end);
    };

    return (
      <section
        className="bg-vgswhite p-4 rounded-lg shadow-sm border border-vgsgray/50 mb-6 flex flex-wrap gap-4 items-end"
        aria-label="Table filters"
      >
        <div className="flex-1 min-w-37.5">
          <Input
            label="Name"
            value={filters.nombre || ""}
            onChange={(e) => onFilterChange("nombre", e.target.value)}
            placeholder="Type a name"
            icon={faMagnifyingGlass}
            animate={false}
          />
        </div>
        <div className="w-40">
          <Input
            label="Identification"
            value={filters.cedula || ""}
            onChange={(e) => onFilterChange("cedula", e.target.value)}
            placeholder="12345..."
            icon={faIdBadge}
            animate={false}
          />
        </div>
        {showDateFilter && (
          <div className="w-72">
            <DateRangePicker
              label="Date Range"
              icon={faCalendarDays}
              startDate={filters.fechaInicio}
              endDate={filters.fechaFin}
              onChange={handleDateChange}
              animate={false}
            />
          </div>
        )}
        {showStatusFilter && (
          <div className="w-44">
            <Input
              type="select"
              label="Status"
              icon={faFilter}
              value={filters.estado || ""}
              onChange={(e) => onFilterChange("estado", e.target.value)}
              animate={false}
            >
              <option value="">All statuses</option>
              {Object.entries(STATUS_CONFIG).map(
                ([key, value]) =>
                  key !== "default" && (
                    <option key={key} value={key}>
                      {value.label}
                    </option>
                  ),
              )}
            </Input>
          </div>
        )}
        <Button
          onClick={onClear}
          variant="transparent"
          animation="shrink"
          className="text-vgsblack/60"
          icon={faRotateLeft}
          title="Clear all filters"
        >
          Reset
        </Button>
      </section>
    );
  },
);

FilterBar.displayName = "FilterBar";

export default FilterBar;
