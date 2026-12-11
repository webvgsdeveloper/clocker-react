// src/components/layout/NotificationBell.jsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { faBell } from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import NotificationCenter from "./NotificationCenter";
import { useNotification } from "../../contexts/NotificationContext";
import { useEvents } from "../../contexts/EventsContext";

const NotificationBell = () => {
  const { notifications } = useNotification();
  const { pendingAttendances } = useEvents();
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount =
    notifications.filter((n) => !n.read).length +
    (pendingAttendances?.length || 0);

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        icon={faBell}
        variant="transparent"
        animation="pop"
        aria-label="Open notifications"
        aria-haspopup="dialog"
        className="relative text-xl"
      >
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute top-1 right-1 z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 border-vgswhite bg-vgsred text-[10px] font-medium text-vgswhite tabular-nums"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </Button>

      <NotificationCenter isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
};

export default NotificationBell;
