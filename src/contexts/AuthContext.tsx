import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api from "../services/api";
import { env } from "../config/env";
import {
  io,
  type Socket,
  type ManagerOptions,
  type SocketOptions,
} from "socket.io-client";
import { useNotification } from "./NotificationContext";
import type { Id, User, Workgroup } from "../types";

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  activeGroup: Workgroup | null;
  socket: Socket | null;
  loading: boolean;
  login: (cedula: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateUser: (newData: Partial<User>) => void;
  switchGroup: (groupId: Id) => void;
  can: (permissionName: string) => boolean;
  groupWith: (permissionName: string) => Workgroup | undefined;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

// Global notifications belong to no group, so any group can grant this one.
const CROSS_GROUP_PERMISSION = "delete notifications";

const isTokenExpired = (token: string | null): boolean => {
  if (!token) return true;
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      window
        .atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join(""),
    );
    const { exp } = JSON.parse(jsonPayload);
    return Date.now() >= exp * 1000;
  } catch (_error) {
    return true;
  }
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeGroup, setActiveGroup] = useState<Workgroup | null>(null);
  const [socketInstance, setSocketInstance] = useState<Socket | null>(null);
  const socket = useRef<Socket | null>(null);
  const { addNotification } = useNotification();
  const queryClient = useQueryClient();

  const logout = useCallback(async () => {
    try {
      const storedToken = localStorage.getItem("token");
      if (storedToken) {
        await api.logout(storedToken);
      }
    } catch (error) {
      console.error("Error during status logout:", error);
    } finally {
      if (socket.current) socket.current.disconnect();
      socket.current = null;
      setSocketInstance(null);
      setToken(null);
      setUser(null);
      setActiveGroup(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("activeGroupId");
      sessionStorage.removeItem("vgs_welcomed");
      window.location.reload();
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const isLoggedIn = !!localStorage.getItem("token");
      if (isLoggedIn) {
        e.preventDefault();
        e.returnValue = "";
        addNotification?.(
          "Clo IA",
          "Remember to log out properly before leaving.",
          "info",
          true,
          true,
        );
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [addNotification]);

  useEffect(() => {
    if (!token) return;

    const checkTokenExpiration = () => {
      if (isTokenExpired(token)) {
        addNotification?.(
          "Clo IA",
          "Your session has expired due to inactivity. Logging out...",
          "info",
          true,
          true,
        );
        logout();
      }
    };

    const interval = setInterval(checkTokenExpiration, 60000);
    return () => clearInterval(interval);
  }, [token, logout, addNotification]);

  const switchGroup = useCallback(
    (groupId: Id) => {
      if (!user || !user.workgroups) return;
      const group = user.workgroups.find((g) => g.id === Number(groupId));
      if (group) {
        setActiveGroup(group);
        localStorage.setItem("activeGroupId", String(group.id));
        queryClient.invalidateQueries();
      }
    },
    [user, queryClient],
  );

  const lastJoinedUserRef = useRef<Id | null>(null);

  const initSocket = useCallback(
    (userId: Id | undefined) => {
      if (!userId) return;

      if (socket.current && socket.current.connected) {
        if (lastJoinedUserRef.current !== userId) {
          socket.current.emit("join_private", userId);
          lastJoinedUserRef.current = userId;
        }
        return;
      }
      if (socket.current) socket.current.disconnect();

      const newSocket = io(env.VITE_SOCKET_URL, {
        auth: (cb) => cb({ token: localStorage.getItem("token") }),
        secure: true,
        reconnection: true,
        rejectUnauthorized: false,
      } as Partial<ManagerOptions & SocketOptions>);

      socket.current = newSocket;
      setSocketInstance(newSocket);

      newSocket.on("connect", () => {
        newSocket.emit("join_private", userId);
        lastJoinedUserRef.current = userId;
      });

      if (newSocket.connected) {
        newSocket.emit("join_private", userId);
        lastJoinedUserRef.current = userId;
      }

      if (newSocket.io) {
        newSocket.io.on("reconnect", () => {
          newSocket.emit("join_private", userId);
          lastJoinedUserRef.current = userId;
        });
      }

      newSocket.on(
        "global_notification",
        (data: { title: string; content: string; type?: string }) => {
          addNotification?.(data.title, data.content, data.type || "info", true);
        },
      );
      return () => {
        if (newSocket) {
          newSocket.off("global_notification");
        }
      };
    },
    [addNotification],
  );

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    const storedGroupId = localStorage.getItem("activeGroupId");

    if (storedToken && isTokenExpired(storedToken)) {
      logout();
      setLoading(false);
      return;
    }

    if (storedToken && storedUser) {
      const parsedUser: User = JSON.parse(storedUser);
      setToken(storedToken);
      setUser(parsedUser);

      if (parsedUser.workgroups && parsedUser.workgroups.length > 0) {
        const initialGroup =
          parsedUser.workgroups.find((g) => g.id === Number(storedGroupId)) ||
          parsedUser.workgroups[0];
        setActiveGroup(initialGroup);
        localStorage.setItem("activeGroupId", String(initialGroup.id));
      }

      initSocket(parsedUser.user_id);
    }
    setLoading(false);

    const handleUnauthorized = () => logout();
    window.addEventListener("unauthorized-access", handleUnauthorized);

    return () => {
      window.removeEventListener("unauthorized-access", handleUnauthorized);
    };
  }, [logout, initSocket]);

  const login = useCallback(
    async (cedula: string): Promise<{ success: boolean; error?: string }> => {
      try {
        const response = await api.login(cedula);
        setToken(response.token);
        setUser(response.user);

        if (response.user.workgroups && response.user.workgroups.length > 0) {
          const defaultGroup = response.user.workgroups[0];
          setActiveGroup(defaultGroup);
          localStorage.setItem("activeGroupId", String(defaultGroup.id));
        }

        localStorage.setItem("token", response.token);
        localStorage.setItem("user", JSON.stringify(response.user));
        initSocket(response.user.user_id);
        return { success: true };
      } catch (error) {
        return { success: false, error: (error as Error).message };
      }
    },
    [initSocket],
  );

  const updateUser = useCallback((newData: Partial<User>) => {
    setUser((prev) => {
      const updated = { ...prev, ...newData } as User;
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const groupWith = useCallback(
    (permissionName: string): Workgroup | undefined => {
      const search = String(permissionName).trim().toLowerCase();
      const candidates =
        search === CROSS_GROUP_PERMISSION
          ? [activeGroup, ...(user?.workgroups ?? [])]
          : [activeGroup];
      return candidates.find(
        (group): group is Workgroup =>
          group?.role === "administrator" ||
          (Array.isArray(group?.permissions) &&
            group.permissions.some(
              (p) => String(p).trim().toLowerCase() === search,
            )),
      );
    },
    [user, activeGroup],
  );

  const can = useCallback(
    (permissionName: string): boolean =>
      !!user &&
      (user.rol === "administrator" || !!groupWith(permissionName)),
    [user, groupWith],
  );

  const isAdmin = useMemo(
    () =>
      activeGroup?.role === "administrator" || user?.rol === "administrator",
    [activeGroup?.role, user?.rol],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      activeGroup,
      socket: socketInstance || socket.current,
      loading,
      login,
      logout,
      updateUser,
      switchGroup,
      can,
      groupWith,
      isAdmin,
    }),
    [
      user,
      token,
      activeGroup,
      socketInstance,
      loading,
      login,
      logout,
      updateUser,
      switchGroup,
      can,
      groupWith,
      isAdmin,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
