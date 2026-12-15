// src/components/admin/UserTable.tsx
import { memo, useState, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "../common/Button";
import Badge from "../common/Badge";
import ConfirmationBox from "../common/ConfirmationBox";
import { useAuth } from "../../contexts/AuthContext";
import { tableRowVariants } from "../common/animations/lists";
import {
  faEdit,
  faTrash,
  faExclamationTriangle,
} from "@fortawesome/free-solid-svg-icons";
import SortableHeader from "../common/SortableHeader";
import type { AdminUser, Id } from "../../types";

interface SortState {
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

interface UserRowProps {
  user: AdminUser;
  canEdit?: boolean;
  canDelete?: boolean;
  onDelete: (user: AdminUser) => void;
  onEdit: (user: AdminUser) => void;
}

const UserRow = memo(
  forwardRef<HTMLTableRowElement, UserRowProps>(
    ({ user, canEdit, canDelete, onDelete, onEdit }, ref) => {
      return (
        <motion.tr
          ref={ref}
          variants={tableRowVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="hover:bg-vgsgray/10 transition-colors border-b border-vgsgray/50 bg-vgswhite"
        >
          <td className="text-sm text-vgsblack px-6 py-4 font-mono">{user.cedula}</td>
          <td className="text-sm text-vgsblack font-medium capitalize px-6 py-4">
            {user.nombre}
          </td>
          <td className="text-center px-4 py-4">
            <Badge variant="gray" size="sm" className="capitalize">
              {user.rol}
            </Badge>
          </td>
          <td className="text-center px-4 py-4">
            <Badge variant={user.is_active ? "red" : "gray"} size="sm">
              {user.is_active ? "Active" : "Inactive"}
            </Badge>
          </td>
          <td className="text-center px-6 py-4 whitespace-nowrap">
            <div className="flex justify-center gap-2">
              {canEdit && (
                <Button
                  onClick={() => onEdit(user)}
                  icon={faEdit}
                  title="Edit user"
                  aria-label="Edit user"
                  variant="blue"
                  animation="grow"
                  className="text-xs py-1"
                />
              )}
              {canDelete && (
                <Button
                  onClick={() => onDelete(user)}
                  icon={faTrash}
                  title="Delete user"
                  aria-label="Delete user"
                  variant="red"
                  animation="grow"
                  className="text-xs py-1"
                />
              )}
              {!canDelete && !canEdit && (
                <span className="text-[10px] text-vgsgray italic">
                  No permissions
                </span>
              )}
            </div>
          </td>
        </motion.tr>
      );
    },
  ),
);

UserRow.displayName = "UserRow";

interface UserTableProps {
  users: AdminUser[];
  onDelete: (userId: Id) => void;
  onEdit: (user: AdminUser) => void;
  sorting?: SortState | null;
  onSort: (column: string) => void;
}

interface ConfirmConfig {
  isOpen: boolean;
  user: AdminUser | null;
}

const UserTable = memo(
  ({ users, onDelete, onEdit, sorting, onSort }: UserTableProps) => {
    const { can } = useAuth();
    const canEdit = can("Edit Users");
    const canDelete = can("Delete Users");
    const [confirmConfig, setConfirmConfig] = useState<ConfirmConfig>({
      isOpen: false,
      user: null,
    });

    const handleDeleteClick = (user: AdminUser) => {
      setConfirmConfig({
        isOpen: true,
        user: user,
      });
    };

    const handleConfirmDelete = () => {
      if (!confirmConfig.user) return;
      const userId = confirmConfig.user.user_id || confirmConfig.user.ROWID;
      if (userId != null) onDelete(userId);
      setConfirmConfig({ isOpen: false, user: null });
    };

    return (
      <div className="overflow-x-auto md:scrollbar-none shadow-sm rounded-lg border border-vgsgray/30 bg-vgswhite">
        <table className="min-w-full border-collapse">
          <thead>
            <tr>
              <SortableHeader
                label="Identification"
                column="cedula"
                currentSort={sorting}
                onSort={onSort}
              />
              <SortableHeader
                label="Full Name"
                column="nombre"
                currentSort={sorting}
                onSort={onSort}
              />
              <SortableHeader
                label="Role"
                column="rol"
                currentSort={sorting}
                onSort={onSort}
              />
              <SortableHeader
                label="Status"
                column="is_active"
                currentSort={sorting}
                onSort={onSort}
              />
              <th
                scope="col"
                className="bg-vgsgray/10 border-b border-vgsblack/[0.08] px-6 py-3 text-center text-xs font-medium text-vgsblack/60"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-vgsgray/50">
            <AnimatePresence initial={false} mode="sync">
              {users.length > 0 ? (
                users.map((user) => (
                  <UserRow
                    key={user.user_id || user.ROWID}
                    user={user}
                    canEdit={canEdit}
                    canDelete={canDelete}
                    onDelete={handleDeleteClick}
                    onEdit={onEdit}
                  />
                ))
              ) : (
                <motion.tr
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-vgswhite"
                >
                  <td
                    colSpan={5}
                    className="py-10 text-center text-sm text-vgsblack/60"
                  >
                    No users to display
                  </td>
                </motion.tr>
              )}
            </AnimatePresence>
          </tbody>
        </table>

        <ConfirmationBox
          isOpen={confirmConfig.isOpen}
          onClose={() => setConfirmConfig({ isOpen: false, user: null })}
          onConfirm={handleConfirmDelete}
          title="Confirm Deletion"
          description={
            <>
              Are you sure you want to delete {confirmConfig.user?.nombre}?
              <br />
              This action cannot be undone.
            </>
          }
          confirmText="Delete User"
          variant="rec"
          icon={faExclamationTriangle}
        />
      </div>
    );
  },
);

UserTable.displayName = "UserTable";

export default UserTable;
