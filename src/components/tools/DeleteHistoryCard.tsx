import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  faCalendarDays,
  faClockRotateLeft,
  faFileExcel,
  faTrash,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import Button from "../common/Button";
import ConfirmationBox from "../common/ConfirmationBox";
import DateRangePicker from "../common/DateRangePicker";
import Input from "../common/Input";
import { formatDateTime, shortenName } from "../../utils/formatters";
import type { User } from "../../types";
import ToolCard from "./ToolCard";
import useReportExport from "./useReportExport";

const TITLE = "Delete history";
const AFFECTED_QUERIES = [
  "history",
  "metrics",
  "my-history",
  "my-metrics",
  "user-timeline",
];

interface PendingDelete {
  filters: Parameters<typeof api.deleteHistory>[1];
  summary: string;
}

interface DeleteHistoryCardProps {
  token: string | null;
  users: User[];
}

const DeleteHistoryCard = ({ token, users }: DeleteHistoryCardProps) => {
  const { activeGroup, can } = useAuth();
  const { addNotification } = useNotification();
  const queryClient = useQueryClient();
  const { exportReport, isExporting } = useReportExport(token);

  const [[startDate, endDate], setDates] = useState<
    [Date | undefined, Date | undefined]
  >([undefined, undefined]);
  const [cedula, setCedula] = useState("");
  const [pending, setPending] = useState<PendingDelete | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const user = users.find((u) => u.cedula === cedula);
  const hasSelection = !!cedula || !!startDate;

  const handleReview = async () => {
    if (!activeGroup) return;
    const period = {
      start_date: startDate?.toISOString(),
      end_date: endDate?.toISOString(),
    };
    setBusy(true);
    try {
      let amount = "All matching records";
      if (can("View History")) {
        const { meta } = await api.getHistory(token, {
          cedula: cedula || undefined,
          ...period,
          page: 1,
          limit: 1,
        });
        if (meta?.total === 0) {
          addNotification(TITLE, "No records match this selection", "info");
          return;
        }
        if (meta?.total) {
          amount = `${meta.total.toLocaleString("en-US")} ${meta.total === 1 ? "record" : "records"}`;
        }
      }
      const owner = user?.nombre ?? "all users";
      const range = startDate
        ? `from ${formatDateTime(period.start_date)} to ${formatDateTime(period.end_date)}`
        : "from all dates";
      setPending({
        filters: {
          workgroup_id: activeGroup.id,
          user_id: cedula || undefined,
          ...period,
        },
        summary: `${amount} of ${owner} in ${activeGroup.name}, ${range}, will be deleted. This cannot be undone.`,
      });
      setConfirmOpen(true);
    } catch (error) {
      addNotification(TITLE, (error as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      const { deleted } = await api.deleteHistory(token, pending.filters);
      AFFECTED_QUERIES.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      );
      setDates([undefined, undefined]);
      setCedula("");
      addNotification(
        TITLE,
        `Records deleted: ${deleted.toLocaleString("en-US")}`,
        "success",
      );
    } catch (error) {
      addNotification(TITLE, (error as Error).message, "error");
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  };

  return (
    <ToolCard
      icon={faClockRotateLeft}
      iconClassName="text-vgsred"
      title={TITLE}
      description="Remove status records of the active group by user, by date or both"
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Input
          type="select"
          label="User"
          icon={faUser}
          value={cedula}
          onChange={(e) => setCedula(e.target.value)}
          options={[
            { value: "", label: "All users" },
            ...users.flatMap((u) =>
              u.cedula
                ? [{ value: u.cedula, label: shortenName(u.nombre) }]
                : [],
            ),
          ]}
        />
        <DateRangePicker
          label="Date range"
          icon={faCalendarDays}
          startDate={startDate}
          endDate={endDate}
          onChange={setDates}
          allowWeekends
          placeholder="Any date"
          animate={false}
        />
      </div>

      <div className="mt-auto flex flex-wrap gap-2">
        <Button
          variant="red"
          icon={faTrash}
          animation="shrink"
          className="w-full sm:w-auto"
          disabled={busy || !activeGroup || !hasSelection}
          onClick={handleReview}
        >
          Delete history
        </Button>
        {can("View Stats") && (
          <Button
            variant="gray"
            icon={faFileExcel}
            animation="shrink"
            className="w-full sm:w-auto"
            disabled={isExporting || !hasSelection}
            onClick={() =>
              // The export endpoint requires both dates.
              exportReport({
                startDate: startDate ?? new Date(0),
                endDate: endDate ?? new Date(),
                userId: user?.user_id,
              })
            }
          >
            {isExporting ? "Exporting" : "Download a copy"}
          </Button>
        )}
      </div>

      <ConfirmationBox
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        loading={busy}
        title={TITLE}
        description={pending?.summary}
        confirmText="Delete"
        variant="rec"
        icon={faTrash}
        confirmIcon={faTrash}
      />
    </ToolCard>
  );
};

export default DeleteHistoryCard;
