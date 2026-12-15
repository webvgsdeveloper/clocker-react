// src/components/admin/StatusTable.tsx
import type { KeyboardEvent } from "react";
import api from "../../services/api";
import Image from "../common/Image";
import StatusBadge from "../common/StatusBadge";
import SortableHeader from "../common/SortableHeader";
import { shortenName } from "../../utils/formatters";
import type { AdminStatusUser } from "../../types";

interface SortState {
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

interface StatusTableProps {
  users: AdminStatusUser[];
  sorting?: SortState | null;
  onSort: (column: string) => void;
  onSelect: (user: AdminStatusUser) => void;
}

const formatActivity = (lastUpdate?: string | null) =>
  lastUpdate
    ? new Date(lastUpdate).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "No activity";

const StatusTable = ({ users, sorting, onSort, onSelect }: StatusTableProps) => (
  <div className="overflow-hidden rounded-lg border border-vgsgray/30 bg-vgswhite shadow-xs">
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            <SortableHeader
              label="User"
              column="nombre"
              currentSort={sorting}
              onSort={onSort}
              className="px-6 text-left"
            />
            <SortableHeader
              label="Status"
              column="estado"
              currentSort={sorting}
              onSort={onSort}
            />
            <SortableHeader
              label="Last activity"
              column="last_update"
              currentSort={sorting}
              onSort={onSort}
            />
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr
              key={user.user_id}
              onClick={() => onSelect(user)}
              tabIndex={0}
              onKeyDown={(e: KeyboardEvent<HTMLTableRowElement>) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(user);
                }
              }}
              className="group cursor-pointer border-b border-vgsgray/20 transition-colors hover:bg-vgsgray/5 focus:bg-vgsgray/5 focus:outline-none"
            >
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  <Image
                    src={api.getFileUrl(user.profile_picture, user.nombre)}
                    alt={user.nombre}
                    className="h-10 w-10 rounded-full border border-vgsgray/20 object-cover"
                  />
                  <span
                    title={user.nombre}
                    className="text-xs font-medium capitalize text-vgsblack transition-colors group-hover:text-vgsred"
                  >
                    {shortenName(user.nombre)}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex justify-center">
                  <StatusBadge status={user.current_status} />
                </div>
              </td>
              <td className="px-6 py-4 text-center">
                <span className="text-xs font-medium text-vgsblack/60">
                  {formatActivity(user.last_update)}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default StatusTable;
