import { useState } from "react";
import {
  faCalendarDays,
  faDownload,
  faFileExcel,
  faFilter,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import DateRangePicker from "../common/DateRangePicker";
import Input from "../common/Input";
import { STATUS_CONFIG } from "../layout/statusConfig";
import { RELEVANT_STATUSES, getPresetRange } from "../reports/analyticsConfig";
import { shortenName } from "../../utils/formatters";
import type { User } from "../../types";
import ToolCard from "./ToolCard";
import useReportExport from "./useReportExport";

interface ExportReportCardProps {
  token: string | null;
  users: User[];
}

const ExportReportCard = ({ token, users }: ExportReportCardProps) => {
  const [[startDate, endDate], setDates] = useState<
    [Date | undefined, Date | undefined]
  >(() => getPresetRange("week"));
  const [userId, setUserId] = useState("");
  const [status, setStatus] = useState("");
  const { exportReport, isExporting } = useReportExport(token);

  return (
    <ToolCard
      icon={faFileExcel}
      iconClassName="text-green-600"
      title="Export report"
      description="Download an Excel file with the detailed status log for the period"
    >
      <div className="grid items-end gap-4 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_auto]">
        <DateRangePicker
          label="Date range"
          icon={faCalendarDays}
          startDate={startDate}
          endDate={endDate}
          onChange={setDates}
          allowWeekends
          animate={false}
        />
        <Input
          type="select"
          label="User"
          icon={faUser}
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          options={[
            { value: "", label: "All users" },
            ...users.map((u) => ({
              value: u.user_id,
              label: shortenName(u.nombre),
            })),
          ]}
        />
        <Input
          type="select"
          label="Status"
          icon={faFilter}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { value: "", label: "All statuses" },
            ...RELEVANT_STATUSES.map((st) => ({
              value: st,
              label: STATUS_CONFIG[st]?.label || st,
            })),
          ]}
        />
        <Button
          variant="green"
          icon={faDownload}
          animation="shrink"
          className="min-h-10.5"
          disabled={isExporting || !startDate || !endDate}
          onClick={() => exportReport({ startDate, endDate, userId, status })}
        >
          {isExporting ? "Exporting" : "Export to Excel"}
        </Button>
      </div>
    </ToolCard>
  );
};

export default ExportReportCard;
