// src/components/dashboard/StatusManager.tsx
import { useState, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import { useAuth } from "../../contexts/AuthContext";
import { useMyStatus } from "../../contexts/MyStatusContext";
import CurrentStatus from "./CurrentStatus";
import StatusButtons from "./StatusButtons";
import { CurrentStatusSkeleton } from "./StatusManagerSkeleton";
import UserTimelineModal from "./UserTimelineModal";
import Card from "../common/Card";
import ConfirmationBox from "../common/ConfirmationBox";
import { SkeletonSwap } from "../common/Skeleton";
import { getStatusConfig } from "../layout/statusConfig";

interface ConfirmModalState {
  isOpen: boolean;
  pendingStatus: string | null;
  title: string;
  description: string;
  variant: string;
  icon: IconProp | null;
  confirmIcon?: IconProp | null;
  confirmText: string;
}

const CLOSED_CONFIRM: ConfirmModalState = {
  isOpen: false,
  pendingStatus: null,
  title: "",
  description: "",
  variant: "blue",
  icon: null,
  confirmText: "Yes",
};

const buildConfirmation = (status: string): ConfirmModalState => {
  const config = getStatusConfig(status);
  const {
    description = `You are about to change your status to ${config.label}.`,
    action = "Yes, change",
  } = config.confirm ?? {};

  return {
    isOpen: true,
    pendingStatus: status,
    title: `Switch to ${config.label}?`,
    icon: config.icon,
    confirmIcon: config.icon,
    description,
    variant: status,
    confirmText: action,
  };
};

const StatusManager = () => {
  const { user, token, can } = useAuth();
  const { status, lastUpdate, isLoading, isUpdating, changeStatus } =
    useMyStatus();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const canViewHistory = can("Update Status");

  const timelineUser = useMemo(
    () => ({
      nombre: user?.nombre,
      current_status: status,
      last_update: lastUpdate,
    }),
    [user?.nombre, status, lastUpdate],
  );

  const [confirmModal, setConfirmModal] =
    useState<ConfirmModalState>(CLOSED_CONFIRM);

  const closeConfirmation = useCallback(
    () => setConfirmModal((prev) => ({ ...prev, isOpen: false })),
    [],
  );

  // Confirm every change first to avoid accidental switches.
  const handleSelect = (newStatus: string) =>
    setConfirmModal(buildConfirmation(newStatus));

  // Keep dialog open while in flight so failed changes can retry.
  const handleConfirm = async () => {
    if (!confirmModal.pendingStatus) return;
    const ok = await changeStatus(confirmModal.pendingStatus);
    if (ok) closeConfirmation();
  };

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <SkeletonSwap loading={isLoading} skeleton={<CurrentStatusSkeleton />}>
          <CurrentStatus
            status={status}
            lastUpdate={lastUpdate}
            onOpenHistory={
              canViewHistory
                ? () => setIsHistoryOpen((prev) => !prev)
                : undefined
            }
            isHistoryOpen={isHistoryOpen}
          />
        </SkeletonSwap>
      </Card>
      <Card>
        <StatusButtons
          currentStatus={status}
          onStatusChange={handleSelect}
          loading={isUpdating}
        />
      </Card>
      <ConfirmationBox
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        icon={confirmModal.icon}
        confirmIcon={confirmModal.confirmIcon}
        description={confirmModal.description}
        variant={confirmModal.variant}
        confirmText={confirmModal.confirmText}
        cancelText="Cancel"
        onConfirm={handleConfirm}
        onClose={closeConfirmation}
        loading={isUpdating}
      />
      {/* Portaled to <body>: the animated wrappers would trap position: fixed. */}
      {createPortal(
        <AnimatePresence>
          {isHistoryOpen && canViewHistory && (
            <UserTimelineModal
              key="my-history"
              mode="self"
              user={timelineUser}
              token={token}
              onClose={() => setIsHistoryOpen(false)}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </div>
  );
};

export default StatusManager;
