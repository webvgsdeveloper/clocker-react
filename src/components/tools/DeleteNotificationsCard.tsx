import { useState } from "react";
import {
  faBell,
  faCalendarDays,
  faFilter,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import Button from "../common/Button";
import ConfirmationBox from "../common/ConfirmationBox";
import DateRangePicker from "../common/DateRangePicker";
import Input from "../common/Input";
import { formatDateTime } from "../../utils/formatters";
import ToolCard from "./ToolCard";

const TITLE = "Delete global notifications";

interface DeleteNotificationsCardProps {
  token: string | null;
}

const DeleteNotificationsCard = ({ token }: DeleteNotificationsCardProps) => {
  const { groupWith } = useAuth();
  const { addNotification } = useNotification();
  const [scope, setScope] = useState("range");
  const [[startDate, endDate], setDates] = useState<
    [Date | undefined, Date | undefined]
  >([undefined, undefined]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const period =
    startDate && endDate
      ? { start_date: startDate.toISOString(), end_date: endDate.toISOString() }
      : null;
  const filters = scope === "all" ? { all: true as const } : period;
  const target =
    scope === "all"
      ? "All global notifications"
      : `Global notifications from ${formatDateTime(period?.start_date)} to ${formatDateTime(period?.end_date)}`;

  const handleDelete = async () => {
    if (!filters) return;
    setDeleting(true);
    try {
      const { deleted } = await api.deleteGlobalNotifications(
        token,
        filters,
        groupWith("Delete Notifications")?.id,
      );
      setConfirmOpen(false);
      addNotification(
        TITLE,
        `Notifications deleted: ${deleted.toLocaleString("en-US")}`,
        "success",
      );
    } catch (error) {
      setConfirmOpen(false);
      addNotification(TITLE, (error as Error).message, "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <ToolCard
      icon={faBell}
      iconClassName="text-vgsred"
      title={TITLE}
      description="Remove notifications sent to everyone, by date or all at once"
    >
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <Input
          type="select"
          label="Notifications"
          icon={faFilter}
          value={scope}
          onChange={(e) => setScope(e.target.value)}
          options={[
            { value: "range", label: "By date range" },
            { value: "all", label: "All notifications" },
          ]}
        />
        {scope === "range" && (
          <DateRangePicker
            label="Date range"
            icon={faCalendarDays}
            startDate={startDate}
            endDate={endDate}
            onChange={setDates}
            allowWeekends
            placeholder="Select dates"
            align="right"
            animate={false}
          />
        )}
      </div>

      <div className="mt-auto">
        <Button
          variant="red"
          icon={faTrash}
          animation="shrink"
          className="w-full sm:w-auto"
          disabled={!filters}
          onClick={() => setConfirmOpen(true)}
        >
          Delete notifications
        </Button>
      </div>

      <ConfirmationBox
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        loading={deleting}
        title={TITLE}
        description={`${target} will be deleted. This cannot be undone.`}
        confirmText="Delete"
        variant="rec"
        icon={faTrash}
        confirmIcon={faTrash}
      />
    </ToolCard>
  );
};

export default DeleteNotificationsCard;
