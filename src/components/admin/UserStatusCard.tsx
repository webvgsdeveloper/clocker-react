// src/components/admin/UserStatusCard.tsx
import { memo } from "react";
import { motion } from "framer-motion";
import api from "../../services/api";
import Card from "../common/Card";
import Image from "../common/Image";
import StatusBadge from "../common/StatusBadge";
import { shortenName } from "../../utils/formatters";
import { gridItemVariants } from "../common/animations";
import type { AdminStatusUser } from "../../types";

interface UserStatusCardProps {
  user: AdminStatusUser;
  onClick: (user: AdminStatusUser) => void;
}

const UserStatusCard = memo(({ user, onClick }: UserStatusCardProps) => {
  const activity = user.last_update
    ? `Last activity ${new Date(user.last_update).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "No recent activity";

  return (
    <motion.li variants={gridItemVariants} className="h-full list-none">
      <button
        type="button"
        onClick={() => onClick(user)}
        className="group h-full w-full cursor-pointer rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue/40"
      >
        <Card className="h-full transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-px hover:shadow-md">
          <div className="flex h-full items-center gap-3">
            <Image
              src={api.getFileUrl(user.profile_picture, user.nombre)}
              alt={user.nombre}
              className="h-12 w-12 rounded-full border border-vgsblack/[0.08] object-cover transition-colors group-hover:border-vgsred"
            />
            <div className="min-w-0">
              <p
                title={user.nombre}
                className="truncate font-medium capitalize text-vgsblack transition-colors group-hover:text-vgsred"
              >
                {shortenName(user.nombre)}
              </p>
              <p className="truncate text-xs text-vgsblack/60">{activity}</p>
            </div>
            <StatusBadge status={user.current_status} className="ml-auto shrink-0" />
          </div>
        </Card>
      </button>
    </motion.li>
  );
});

UserStatusCard.displayName = "UserStatusCard";

export default UserStatusCard;
