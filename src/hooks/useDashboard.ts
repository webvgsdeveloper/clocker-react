// src/hooks/useDashboard.ts
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { useNotification } from "../contexts/NotificationContext";
import api from "../services/api";
import { parseOrWarn, newDirectMessageSchema } from "../schemas";
import type { Id, AdminUser } from "../types";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { UserFormData } from "../components/admin/UserForm";

const ITEMS_PER_PAGE = 12;

export interface DashboardTab {
  id: string;
  label: string;
  icon: IconProp;
  group: string;
  // El plan (RIESGO #4) exige conservar perm como string | string[].
  perm?: string | string[];
  [key: string]: unknown;
}

interface DashboardMeta {
  total_records: number;
  total_pages: number;
}

interface DashboardData {
  users: AdminUser[];
  meta: DashboardMeta;
}

/** Cambio de estado de un usuario recibido por socket (claves variables). */
interface UserStatusChangePayload {
  user_id?: Id;
  userId?: Id;
  id?: Id;
  status?: string;
  current_status?: string;
  last_update?: string;
  lastUpdate?: string;
}

const EMPTY_META: DashboardMeta = { total_records: 0, total_pages: 0 };

interface DashboardSorting {
  sortBy: string;
  sortOrder: "ASC" | "DESC";
}

interface DashboardFilters {
  nombre: string;
  cedula: string;
  estado: string;
  // En runtime el DateRangePicker entrega objetos Date; el picker solo se
  // muestra fuera del panel admin, así que aquí normalmente queda en null.
  fechaInicio: Date | null;
  fechaFin: Date | null;
}

export const useDashboard = (allTabs: DashboardTab[]) => {
  const { token, can, user, socket } = useAuth();
  const { addNotification, showLoading, hideLoading } = useNotification();

  const queryClient = useQueryClient();

  const [showUserForm, setShowUserForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [activeTab, setActiveTab] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [sorting, setSorting] = useState<DashboardSorting>({
    sortBy: "nombre",
    sortOrder: "ASC",
  });
  const [filters, setFilters] = useState<DashboardFilters>({
    nombre: "",
    cedula: "",
    estado: "",
    fechaInicio: null,
    fechaFin: null,
  });
  const [debouncedFilters, setDebouncedFilters] = useState(filters);
  const loadingRefs = useRef({ show: showLoading, hide: hideLoading });
  useEffect(() => {
    loadingRefs.current = { show: showLoading, hide: hideLoading };
  }, [showLoading, hideLoading]);

  const allowedTabs = useMemo(() => {
    return allTabs.filter((tab) => {
      if (!tab.perm) return true;
      if (Array.isArray(tab.perm)) {
        return tab.perm.some((p) => can(p));
      }
      return can(tab.perm);
    });
  }, [allTabs, can]);

  useEffect(() => {
    if (
      allowedTabs.length > 0 &&
      (!activeTab || !allowedTabs.find((t) => t.id === activeTab))
    ) {
      setActiveTab(allowedTabs[0].id);
    }
  }, [allowedTabs, activeTab]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters]);

  const isListTab = activeTab === "status" || activeTab === "users";

  const dashboardQueryKey = [
    "dashboard",
    activeTab,
    debouncedFilters,
    currentPage,
    sorting,
  ] as const;

  const {
    data: dashboardData,
    isFetching,
    isLoading,
    dataUpdatedAt,
  } = useQuery<DashboardData>({
    queryKey: dashboardQueryKey,
    enabled: !!token && isListTab,
    // Keeps the list mounted while a new sort, filter or page loads.
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === activeTab ? previous : undefined,
    queryFn: async () => {
      const params = {
        nombre: debouncedFilters.nombre,
        cedula: debouncedFilters.cedula,
        estado: debouncedFilters.estado,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
        sortBy: sorting.sortBy,
        sortOrder: sorting.sortOrder,
      };

      const response =
        activeTab === "status"
          ? await api.getAllStatus(token, params)
          : await api.getUsers(token, params);

      const userList = response.users || response.data || [];
      const rawMeta = response.meta || response.pagination || {};
      const totalRecords =
        rawMeta.total_records ??
        rawMeta.totalRecords ??
        rawMeta.total ??
        rawMeta.count ??
        userList.length;
      const totalPages =
        rawMeta.total_pages ??
        rawMeta.totalPages ??
        rawMeta.pages ??
        (totalRecords > 0 ? Math.ceil(totalRecords / ITEMS_PER_PAGE) : 1);

      return {
        users: userList as AdminUser[],
        meta: {
          total_records: Number(totalRecords) || userList.length,
          total_pages: Number(totalPages) || 1,
        },
      };
    },
  });

  const users = dashboardData?.users ?? [];
  const meta = dashboardData?.meta ?? EMPTY_META;
  const loading = isListTab && isFetching;

  // Reflect the last successful fetch as the "last update" timestamp.
  useEffect(() => {
    if (dataUpdatedAt) setLastUpdate(new Date(dataUpdatedAt));
  }, [dataUpdatedAt]);

  // Drive the global loader overlay from the query's fetching state.
  useEffect(() => {
    const loaderId = "fetch-dashboard-data";
    if (loading) {
      loadingRefs.current.show(
        loaderId,
        "Clocker System",
        "Synchronizing information...",
      );
    } else {
      loadingRefs.current.hide(loaderId);
    }
  }, [loading]);

  const handleActionSuccess = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
  }, [queryClient]);

  const handleSort = useCallback((column: string) => {
    setSorting((prev) => ({
      sortBy: column,
      sortOrder:
        prev.sortBy === column && prev.sortOrder === "ASC" ? "DESC" : "ASC",
    }));
  }, []);

  const handleCreateUser = useCallback(
    async (userData: UserFormData) => {
      const loaderId = "save-user";
      showLoading(loaderId, "User Management", "Saving user data...");
      try {
        const response = await api.createUser(token, { ...userData });
        if (
          can("Manage Permissions") &&
          userData.permissions_ids &&
          response.user_id != null
        ) {
          await api.assignPermissions(
            token,
            response.user_id,
            userData.permissions_ids,
          );
        }
        handleActionSuccess();
        setShowUserForm(false);
        setEditingUser(null);
        return { success: true };
      } catch (error) {
        return { success: false, error: (error as Error).message };
      } finally {
        hideLoading(loaderId);
      }
    },
    [token, can, handleActionSuccess, showLoading, hideLoading],
  );

  const handleDeleteUser = useCallback(
    async (id: Id) => {
      const lId = "delete-user";
      showLoading(lId, "Admin", "Deleting user...");
      try {
        await api.deleteUser(token, id);
        handleActionSuccess();
      } catch (error) {
        console.error("Error deleting user:", error);
      } finally {
        hideLoading(lId);
      }
    },
    [token, handleActionSuccess, showLoading, hideLoading],
  );

  const handleEditUser = useCallback((u: AdminUser) => {
    setEditingUser(u);
    setShowUserForm(true);
  }, []);

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const addNotificationRef = useRef(addNotification);
  addNotificationRef.current = addNotification;

  // Socket listener for live updates
  useEffect(() => {
    if (!socket || !user?.user_id) return;

    const handleUserStatusChanged = (data: UserStatusChangePayload) => {
      console.log("[useDashboard] user_status_changed received:", data);
      const targetUserId = data?.user_id ?? data?.userId ?? data?.id;
      const newStatus = data?.status || data?.current_status;
      const newUpdate =
        data?.last_update || data?.lastUpdate || new Date().toISOString();

      if (targetUserId !== undefined) {
        queryClient.setQueriesData<DashboardData>(
          { queryKey: ["dashboard"] },
          (prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              users: prev.users.map((u) =>
                Number(u.user_id) === Number(targetUserId)
                  ? { ...u, current_status: newStatus, last_update: newUpdate }
                  : u,
              ),
            };
          },
        );
        setLastUpdate(new Date());
      }
    };

    const handleNewDirectMessage = (raw: unknown) => {
      const msg = parseOrWarn(newDirectMessageSchema, raw, {}, "new_direct_message");
      if (
        msg.sender_id !== user.user_id &&
        activeTabRef.current !== "chat" &&
        Number(msg.sender_id) !== 0
      ) {
        addNotificationRef.current(
          msg.sender_name || "Chat",
          msg.message || "New File",
          "chat",
          true,
          false,
          msg.sender_id,
        );
      }
    };

    socket.on("user_status_changed", handleUserStatusChanged);
    socket.on("status_updated", handleUserStatusChanged);
    socket.on("update_status_live", handleUserStatusChanged);
    socket.on("new_direct_message", handleNewDirectMessage);

    return () => {
      socket.off("user_status_changed", handleUserStatusChanged);
      socket.off("status_updated", handleUserStatusChanged);
      socket.off("update_status_live", handleUserStatusChanged);
      socket.off("new_direct_message", handleNewDirectMessage);
    };
  }, [socket, user?.user_id, queryClient]);

  return {
    user,
    token,
    users,
    loading: isLoading,
    showUserForm,
    setShowUserForm,
    editingUser,
    setEditingUser,
    activeTab,
    setActiveTab,
    lastUpdate,
    currentPage,
    setCurrentPage,
    sorting,
    handleSort,
    meta,
    filters,
    setFilters,
    debouncedFilters,
    allowedTabs,
    handleCreateUser,
    handleDeleteUser,
    handleEditUser,
  };
};
