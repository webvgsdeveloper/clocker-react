// src/components/layout/AccountPanel.tsx
import { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "framer-motion";
import { faRightFromBracket } from "@fortawesome/free-solid-svg-icons";
import Image from "../common/Image";
import IconButton from "../common/IconButton";
import EditProfileModal from "../profile/EditProfileModal";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { shortenName } from "../../utils/formatters";
import api from "../../services/api";

interface AccountPanelProps {
  compact?: boolean;
}

// Profile shortcut and log out. The modal is portaled to <body> because the
// sidebar is transformed on mobile, which would trap `position: fixed`.
const AccountPanel = ({ compact }: AccountPanelProps) => {
  const { user, logout, updateUser } = useAuth();
  const { addNotification } = useNotification();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleUpdateProfile = async (formData: FormData) => {
    try {
      const token = localStorage.getItem("token");
      const res = await api.updateProfile(token, formData);

      updateUser({
        nombre: res.data?.nombre,
        profile_picture: res.data?.profile_picture || user?.profile_picture,
      });
      setIsModalOpen(false);
      addNotification(
        "Clocker IA",
        "Profile updated successfully",
        "success",
        true,
        true,
      );
    } catch (err) {
      console.error(err);
      addNotification(
        "Clocker IA",
        "Error updating profile",
        "error",
        true,
        true,
      );
    }
  };

  return (
    <>
      <div
        className={
          compact ? "flex flex-col items-center gap-1" : "flex items-center gap-1"
        }
      >
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          aria-label="View or edit profile"
          title={compact ? user?.nombre : undefined}
          className="group flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-lg p-1.5 text-left transition-colors duration-150 hover:bg-vgsgray/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2"
        >
          <Image
            src={api.getFileUrl(user?.profile_picture, user?.nombre)}
            alt={`Profile of ${user?.nombre}`}
            className="h-8 w-8 shrink-0 rounded-full border border-vgsblack/[0.08]"
          />
          {!compact && (
            <span className="min-w-0">
              <span className="block text-xs text-vgsblack/60">My account</span>
              <span className="block truncate text-sm font-medium capitalize text-vgsblack transition-colors group-hover:text-vgsred">
                {shortenName(user?.nombre)}
              </span>
            </span>
          )}
        </button>
        <IconButton
          icon={faRightFromBracket}
          label="Log Out"
          onClick={logout}
          hoverClassName="hover:text-vgsred"
        />
      </div>

      {createPortal(
        <AnimatePresence>
          {isModalOpen && (
            <EditProfileModal
              key="profile-modal"
              user={user}
              onClose={() => setIsModalOpen(false)}
              onUpdate={handleUpdateProfile}
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
};

export default AccountPanel;
