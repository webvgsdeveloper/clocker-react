// src/contexts/MyStatusContext.tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { useAuth } from "./AuthContext";
import { useNotification } from "./NotificationContext";

export interface MyStatusContextValue {
  status: string;
  lastUpdate: string | null;
  isLoaded: boolean;
  isLoading: boolean;
  isUpdating: boolean;
  changeStatus: (newStatus: string) => Promise<boolean>;
}

const MyStatusContext = createContext<MyStatusContextValue | null>(null);

const LOADER_ID = "status-update";

export const useMyStatus = (): MyStatusContextValue => {
  const context = useContext(MyStatusContext);
  if (!context) {
    throw new Error("useMyStatus must be used within a MyStatusProvider");
  }
  return context;
};

// Shared signed-in user status consumed by dashboard and sidebar.
export const MyStatusProvider = ({ children }: { children: ReactNode }) => {
  const { user, token, socket, can, activeGroup } = useAuth();
  const { showLoading, hideLoading, addNotification } = useNotification();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("offline");
  const [lastUpdate, setLastUpdate] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const canUpdate = can("Update Status");

  useEffect(() => {
    if (!token || !canUpdate) return undefined;

    let cancelled = false;

    const load = async () => {
      try {
        const response = await api.getMyStatus(token);
        if (cancelled || !response.status) return;

        setStatus(response.status.current_status || "offline");
        setLastUpdate(response.status.last_update ?? null);
        setIsLoaded(true);
      } catch (error) {
        console.error("Error loading status:", error);
      } finally {
        if (!cancelled) setIsSettled(true);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
    // Status is scoped per workgroup; reload on group switch.
  }, [token, canUpdate, activeGroup?.id]);

  const changeStatus = useCallback(
    async (newStatus: string): Promise<boolean> => {
      showLoading(LOADER_ID, "Status Sync", "Updating your status live...");
      setIsUpdating(true);

      try {
        await api.updateStatus(token, newStatus);

        const now = new Date().toISOString();
        setStatus(newStatus);
        setLastUpdate(now);
        queryClient.invalidateQueries({ queryKey: ["my-history"] });
        queryClient.invalidateQueries({ queryKey: ["my-metrics"] });
        socket?.emit("update_status_live", {
          user_id: user?.user_id,
          status: newStatus,
          name: user?.nombre,
          last_update: now,
        });
        return true;
      } catch (error) {
        console.error("Error updating status:", error);
        addNotification(
          "Status not updated",
          "We couldn't change your status. Please try again.",
          "error",
        );
        return false;
      } finally {
        setIsUpdating(false);
        hideLoading(LOADER_ID);
      }
    },
    [
      token,
      socket,
      user,
      queryClient,
      showLoading,
      hideLoading,
      addNotification,
    ],
  );

  const value = useMemo<MyStatusContextValue>(
    () => ({
      status,
      lastUpdate,
      isLoaded,
      isLoading: canUpdate && !isSettled,
      isUpdating,
      changeStatus,
    }),
    [
      status,
      lastUpdate,
      isLoaded,
      canUpdate,
      isSettled,
      isUpdating,
      changeStatus,
    ],
  );

  return (
    <MyStatusContext.Provider value={value}>
      {children}
    </MyStatusContext.Provider>
  );
};
