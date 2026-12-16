// src/components/admin/ToolsPanel.tsx
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { fadeInUp, staggerContainer } from "../common/animations";
import ExportReportCard from "../tools/ExportReportCard";
import DeleteHistoryCard from "../tools/DeleteHistoryCard";
import DeleteNotificationsCard from "../tools/DeleteNotificationsCard";

interface ToolsPanelProps {
  token: string | null;
}

const ToolsPanel = ({ token }: ToolsPanelProps) => {
  const { activeGroup, can } = useAuth();
  const canExport = can("View Stats");
  const canDeleteHistory = can("Manage History");

  const { data: usersData } = useQuery({
    queryKey: ["workgroup-users", activeGroup?.id],
    queryFn: () => api.getUsers(token, { limit: 1000 }),
    enabled: !!token && (canExport || canDeleteHistory),
  });
  const users = usersData?.users ?? [];

  return (
    // Keyed by group so a selection never carries over to another group.
    <motion.div
      key={activeGroup?.id}
      variants={staggerContainer(0.1)}
      initial={false}
      animate="visible"
      className="flex flex-col gap-6 pb-16 sm:pb-0 xl:flex-row xl:flex-wrap"
    >
      {canExport && (
        <motion.div variants={fadeInUp} className="xl:w-full">
          <ExportReportCard token={token} users={users} />
        </motion.div>
      )}
      {canDeleteHistory && (
        <motion.div variants={fadeInUp} className="xl:flex-1">
          <DeleteHistoryCard token={token} users={users} />
        </motion.div>
      )}
      {can("Delete Notifications") && (
        <motion.div variants={fadeInUp} className="xl:flex-1">
          <DeleteNotificationsCard token={token} />
        </motion.div>
      )}
    </motion.div>
  );
};

export default ToolsPanel;
