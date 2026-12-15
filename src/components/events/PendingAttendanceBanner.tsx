// src/components/events/PendingAttendanceBanner.tsx
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faExclamationCircle,
  faCheck,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import { slideInRight } from "../common/animations";
import type { Id } from "../../types";

interface PendingAttendanceItem {
  id?: Id;
  event_id?: Id;
  title?: string;
  [key: string]: unknown;
}

interface PendingAttendanceBannerProps {
  pendingAttendances: PendingAttendanceItem[];
  actionLoadingId?: Id | null;
  onQuickAttendance: (eventId: Id | undefined, attended: boolean) => void;
}

// Amber reminder shown when the user has completed events awaiting confirmation.
const PendingAttendanceBanner = ({
  pendingAttendances,
  actionLoadingId,
  onQuickAttendance,
}: PendingAttendanceBannerProps) => {
  const count = pendingAttendances.length;
  const first = pendingAttendances[0];
  const firstId = first?.id || first?.event_id;
  const isLoading = actionLoadingId === firstId;

  return (
    <motion.section variants={slideInRight}>
      <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shrink-0">
              <FontAwesomeIcon icon={faExclamationCircle} className="text-lg" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-amber-900">
                You have {count} pending attendance confirmation
                {count > 1 ? "s" : ""}
              </h4>
              <p className="text-xs text-amber-700">
                Please confirm whether you attended your completed activities to
                keep your records up to date.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <span className="text-xs font-medium text-amber-900 hidden md:inline truncate max-w-40">
              {first?.title}
            </span>
            <Button
              variant="green"
              size="xs"
              icon={faCheck}
              animation="grow"
              disabled={isLoading}
              onClick={() => onQuickAttendance(firstId, true)}
            >
              Yes, I attended
            </Button>
            <Button
              variant="gray"
              size="xs"
              icon={faXmark}
              animation="shrink"
              disabled={isLoading}
              onClick={() => onQuickAttendance(firstId, false)}
              className="hover:text-vgsred"
            >
              I did not attend
            </Button>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default PendingAttendanceBanner;
