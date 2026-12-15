// src/services/api.ts
import { z } from "zod";
import { env } from "../config/env";
import { avatarPlaceholder } from "../utils/avatar";
import {
  parseOrThrow,
  loginSchema,
  userListSchema,
  myStatusSchema,
  historySchema,
  chatListSchema,
  messagesSchema,
  eventTypesSchema,
  eventsListSchema,
  eventByIdSchema,
  meetingInfoSchema,
  pendingAttendanceSchema,
  metricsSchema,
} from "../schemas";
import { ApiError } from "../types";
import type {
  Id,
  LoginResponse,
  ReportFilters,
  User,
  Permission,
  ChatContactRow,
  ChatMessageRow,
  HistoryRecord,
  EventRecord,
  EventType,
} from "../types";

const API_BASE_URL = env.VITE_API_URL;

/** Extrae un mensaje de error legible de la respuesta del backend. */
const extractErrorMessage = (data: unknown): string => {
  if (data && typeof data === "object") {
    const d = data as { message?: string | string[]; error?: string };
    if (Array.isArray(d.message)) return d.message.join(", ");
    if (d.message) return d.message;
    if (d.error) return d.error;
  }
  return "Error en el servidor";
};

const toErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

/**
 * Tipo por defecto de las respuestas de los endpoints sin un DTO específico:
 * sobre de datos del backend con envoltura conocida y extras opacos. Los
 * fallos se lanzan como ApiError (ver request()).
 */
type DefaultResponse = ApiEnvelope;

type Token = string | null;

/** Envoltura común del backend. */
interface ApiEnvelope {
  success?: boolean;
  error?: string;
  [key: string]: unknown;
}

/** Metadatos de paginación (los nombres de campo varían según el endpoint). */
interface PageMeta {
  total_records?: number;
  total_pages?: number;
  totalRecords?: number;
  totalPages?: number;
  total?: number;
  count?: number;
  pages?: number;
}

interface UserListResponse extends ApiEnvelope {
  users?: User[];
  data?: User[];
  meta?: PageMeta;
  pagination?: PageMeta;
}

interface HistoryResponse extends ApiEnvelope {
  history?: HistoryRecord[];
  data?: HistoryRecord[];
  meta?: PageMeta;
  pagination?: PageMeta;
}

interface ChatListResponse extends ApiEnvelope {
  contacts?: ChatContactRow[];
}

interface MessagesResponse extends ApiEnvelope {
  messages?: ChatMessageRow[];
}

interface PermissionsResponse extends ApiEnvelope {
  permissions?: Permission[];
}

interface MyStatusResponse extends ApiEnvelope {
  status?: { current_status?: string; last_update?: string | null };
}

interface CreateUserResponse extends ApiEnvelope {
  user_id?: Id;
}

interface EventResponse extends ApiEnvelope {
  data?: EventRecord;
}

interface EventsListResponse extends ApiEnvelope {
  data?: EventRecord[];
  pagination?: PageMeta;
}

interface EventTypesResponse extends ApiEnvelope {
  data?: EventType[];
}

interface UpdateProfileResponse extends ApiEnvelope {
  data?: { nombre?: string; profile_picture?: string | null };
}

/** Datos de una reunión: evento más banderas de rol del solicitante. */
interface MeetingInfoData extends Partial<EventRecord> {
  event?: EventRecord;
  is_host?: boolean;
  is_organizer?: boolean;
}

interface MeetingInfoResponse extends ApiEnvelope {
  data?: MeetingInfoData;
}

interface HistoryParams {
  cedula?: string;
  nombre?: string;
  estado?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

interface DeleteHistoryFilters {
  workgroup_id: number;
  user_id?: string;
  start_date?: string;
  end_date?: string;
}

type DeleteNotificationsFilters =
  | { start_date: string; end_date: string }
  | { all: true };

interface DeleteResponse extends ApiEnvelope {
  deleted: number;
}

interface MyHistoryParams {
  status?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

interface UserListFilters {
  nombre?: string;
  cedula?: string;
  estado?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export interface ChatListFilters {
  nombre?: string;
  estado?: string;
}

interface StatsFilters {
  startDate?: string | Date;
  endDate?: string | Date;
  userId?: Id | null;
}

interface EventQueryParams {
  status?: string;
  scope?: string;
  workgroup_id?: Id;
  start_date?: string;
  end_date?: string;
  page?: number;
  limit?: number;
}

class ApiService {
  getFileUrl(path?: string | null, name: string = "User"): string {
    if (!path || path === "null" || path === "undefined") {
      return avatarPlaceholder(name);
    }
    if (path.startsWith("http")) return path;
    const backendBase = API_BASE_URL.replace(/\/api$/, "");
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${backendBase}${cleanPath}`;
  }

  buildUrl(endpoint: string): string {
    return `${API_BASE_URL}/${endpoint}`;
  }

  getActiveGroupId(): string | null {
    return localStorage.getItem("activeGroupId");
  }

  /**
   * Núcleo de red compartido por los verbos. Lanza ApiError ante fallo de red,
   * sesión expirada (401), HTTP no-OK o respuesta del backend con
   * `success: false`. En caso de éxito devuelve el payload tal cual.
   */
  private async request<T>(
    endpoint: string,
    init: RequestInit,
    token: Token,
    schema?: z.ZodType,
  ): Promise<T> {
    const headers: Record<string, string> = {};
    if (token) headers["Authorization"] = `Bearer ${token}`;
    const workgroupId = this.getActiveGroupId();
    if (workgroupId) headers["x-workgroup-id"] = workgroupId;
    Object.assign(headers, init.headers);

    let response: Response;
    try {
      response = await fetch(this.buildUrl(endpoint), { ...init, headers });
    } catch (error) {
      throw new ApiError(toErrorMessage(error));
    }

    if (response.status === 401) {
      window.dispatchEvent(new Event("unauthorized-access"));
      throw new ApiError("Sesión expirada", 401);
    }

    let data: unknown = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      throw new ApiError(extractErrorMessage(data ?? {}), response.status);
    }
    if (
      data &&
      typeof data === "object" &&
      (data as { success?: unknown }).success === false
    ) {
      throw new ApiError(extractErrorMessage(data), response.status);
    }
    if (schema) return parseOrThrow(schema, data, endpoint) as T;
    return data as T;
  }

  async post<T = DefaultResponse>(
    endpoint: string,
    args: unknown,
    token: Token = null,
    schema?: z.ZodType,
  ): Promise<T> {
    const isFormData = args instanceof FormData;
    const headers: Record<string, string> = {};
    if (!isFormData) headers["Content-Type"] = "application/json";
    return this.request<T>(
      endpoint,
      {
        method: "POST",
        headers,
        body: isFormData ? (args as FormData) : JSON.stringify(args),
      },
      token,
      schema,
    );
  }

  async get<T = DefaultResponse>(
    endpoint: string,
    token: Token = null,
    schema?: z.ZodType,
  ): Promise<T> {
    return this.request<T>(
      endpoint,
      { method: "GET", headers: { "Content-Type": "application/json" } },
      token,
      schema,
    );
  }

  async put<T = DefaultResponse>(
    endpoint: string,
    body: unknown,
    token: Token = null,
  ): Promise<T> {
    const isFormData = body instanceof FormData;
    const headers: Record<string, string> = {};
    if (!isFormData) headers["Content-Type"] = "application/json";
    return this.request<T>(
      endpoint,
      {
        method: "PUT",
        headers,
        body: isFormData ? (body as FormData) : JSON.stringify(body),
      },
      token,
    );
  }

  async delete<T = DefaultResponse>(
    endpoint: string,
    token: Token = null,
    body?: unknown,
    headers: Record<string, string> = {},
  ): Promise<T> {
    return this.request<T>(
      endpoint,
      {
        method: "DELETE",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body),
      },
      token,
    );
  }

  async login(cedula: string) {
    return this.post<LoginResponse>("auth/login", { cedula }, null, loginSchema);
  }
  async logout(token: Token) {
    return this.post("auth/logout", {}, token);
  }
  async getMyStatus(token: Token) {
    return this.get<MyStatusResponse>("users/my-status", token, myStatusSchema);
  }
  async updateProfile(token: Token, formData: FormData) {
    return this.put<UpdateProfileResponse>(
      "users/update-profile",
      formData,
      token,
    );
  }

  async updateStatus(token: Token, newStatus: string) {
    return this.post("status/update", { newStatus }, token);
  }

  async getHistory(token: Token, params: HistoryParams) {
    return this.post<HistoryResponse>(
      "status/history",
      {
        user_id: params.cedula,
        name: params.nombre,
        status: params.estado,
        start_date: params.start_date,
        end_date: params.end_date,
        page: params.page,
        limit: params.limit,
        workgroup_id: this.getActiveGroupId(),
      },
      token,
      historySchema,
    );
  }

  async deleteHistory(token: Token, filters: DeleteHistoryFilters) {
    return this.delete<DeleteResponse>("status/history", token, filters);
  }

  // The backend rejects null and empty filters, so they are left out.
  async getMyHistory(token: Token, params: MyHistoryParams = {}) {
    const cleanPayload = Object.fromEntries(
      Object.entries(params).filter(([, value]) => value != null && value !== ""),
    );
    return this.post<HistoryResponse>(
      "users/my-history",
      cleanPayload,
      token,
      historySchema,
    );
  }

  async getAllStatus(token: Token, filters: UserListFilters = {}) {
    return this.post<UserListResponse>(
      "users/get-users",
      {
        nombre: filters.nombre,
        cedula: filters.cedula,
        estado: filters.estado,
        page: filters.page || 1,
        limit: filters.limit || 10,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        workgroup_id: this.getActiveGroupId(),
      },
      token,
      userListSchema,
    );
  }

  async getUsers(token: Token, params: UserListFilters = {}) {
    return this.post<UserListResponse>(
      "users/get-users",
      {
        nombre: params.nombre,
        cedula: params.cedula,
        page: params.page || 1,
        limit: params.limit || 10,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
        workgroup_id: this.getActiveGroupId(),
      },
      token,
      userListSchema,
    );
  }

  async createUser(token: Token, userData: Record<string, unknown>) {
    return this.post<CreateUserResponse>("users/upsert", { ...userData }, token);
  }

  async deleteUser(token: Token, userId: Id) {
    return this.post("users/delete", { user_id: userId }, token);
  }

  async getAllPermissions(token: Token) {
    return this.get<PermissionsResponse>("users/permissions/all", token);
  }

  async getUserPermissions(token: Token, userId: Id) {
    return this.get<PermissionsResponse>(
      `users/permissions/user/${userId}`,
      token,
    );
  }

  async assignPermissions(token: Token, userId: Id, permissionsIds: Id[]) {
    return this.post(
      "users/permissions/assign",
      { user_id: userId, permissions_ids: permissionsIds },
      token,
    );
  }

  async getChatList(token: Token, filters: ChatListFilters = {}) {
    return this.post<ChatListResponse>(
      "chat/list",
      {
        nombre: filters.nombre,
        estado: filters.estado,
        workgroup_id: this.getActiveGroupId(),
      },
      token,
      chatListSchema,
    );
  }

  async getMessages(token: Token, contactId: Id) {
    return this.get<MessagesResponse>(
      `chat/messages/${contactId}`,
      token,
      messagesSchema,
    );
  }

  async sendChatMessage(
    token: Token,
    receiverId: Id,
    message?: string,
    file: File | null = null,
  ) {
    if (file) {
      const formData = new FormData();
      formData.append("receiver_id", String(receiverId));
      if (message) formData.append("message", message);
      formData.append("file", file);
      return this.post("chat/send", formData, token);
    }
    return this.post("chat/send", { receiver_id: receiverId, message }, token);
  }

  async toggleMuteChat(token: Token, contactId: Id, isMuted: boolean) {
    return this.post(
      "chat/mute",
      { contact_id: contactId, is_muted: Boolean(isMuted) },
      token,
    );
  }

  async deleteChatConversation(token: Token, contactId: Id) {
    return this.post("chat/delete", { contact_id: contactId }, token);
  }

  async checkChatNotifications(token: Token) {
    return this.get("chat/notifications", token);
  }

  async sendGlobalNotification(token: Token, data: unknown) {
    return this.post("notifications/global", data, token);
  }

  async deleteGlobalNotifications(
    token: Token,
    filters: DeleteNotificationsFilters,
    workgroupId?: Id,
  ) {
    return this.delete<DeleteResponse>(
      "notifications/global",
      token,
      filters,
      workgroupId ? { "x-workgroup-id": String(workgroupId) } : {},
    );
  }

  async getMetrics(token: Token, filters: StatsFilters = {}) {
    return this.post(
      "reports/metrics",
      {
        startDate: filters.startDate,
        endDate: filters.endDate,
        userId: filters.userId,
        workgroupId: this.getActiveGroupId(),
      },
      token,
      metricsSchema,
    );
  }

  async getMyStats(token: Token, filters: StatsFilters = {}) {
    return this.post(
      "users/my-stats",
      {
        startDate: filters.startDate,
        endDate: filters.endDate,
      },
      token,
      metricsSchema,
    );
  }

  async exportExcel(token: Token, filters: ReportFilters = {}): Promise<Blob> {
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
    const workgroupId = this.getActiveGroupId();
    if (workgroupId) headers["x-workgroup-id"] = workgroupId;

    const response = await fetch(this.buildUrl("reports/export"), {
      method: "POST",
      headers: headers,
      body: JSON.stringify({
        startDate: filters.startDate,
        endDate: filters.endDate,
        userId: filters.userId,
        status: filters.status || null,
        workgroupId: this.getActiveGroupId(),
      }),
    });

    if (!response.ok) throw new Error("Export failed");

    const blob = await response.blob();
    return blob;
  }

  // Events Endpoints
  async getEventTypes(token: Token) {
    return this.get<EventTypesResponse>("events/types", token, eventTypesSchema);
  }

  async getEvents(token: Token, params: EventQueryParams = {}) {
    const queryParams = new URLSearchParams();
    if (params.status) queryParams.append("status", params.status);
    if (params.scope) queryParams.append("scope", params.scope);
    if (params.workgroup_id)
      queryParams.append("workgroup_id", String(params.workgroup_id));
    if (params.start_date) queryParams.append("start_date", params.start_date);
    if (params.end_date) queryParams.append("end_date", params.end_date);
    if (params.page) queryParams.append("page", String(params.page));
    if (params.limit) queryParams.append("limit", String(params.limit));

    const qs = queryParams.toString();
    const endpoint = qs ? `events?${qs}` : "events";
    return this.get<EventsListResponse>(endpoint, token, eventsListSchema);
  }

  async getEventById(token: Token, id: Id) {
    return this.get<EventResponse>(`events/${id}`, token, eventByIdSchema);
  }

  async createEvent(token: Token, data: unknown) {
    return this.post<EventResponse>("events", data, token);
  }

  async updateEvent(token: Token, id: Id, data: unknown) {
    return this.put<EventResponse>(`events/${id}`, data, token);
  }

  async deleteEvent(token: Token, id: Id) {
    return this.delete(`events/${id}`, token);
  }

  async confirmAttendance(token: Token, eventId: Id, attended: boolean) {
    const status = attended ? "attended" : "absent";
    return this.post(
      `events/${eventId}/attendance`,
      { status, attended: Boolean(attended) },
      token,
    );
  }

  async bulkConfirmAttendance(
    token: Token,
    eventId: Id,
    attendances:
      | unknown[]
      | { attendances?: unknown[]; attendees?: unknown[] }
      | null
      | undefined,
  ) {
    const payload = Array.isArray(attendances)
      ? { attendances }
      : attendances?.attendances
        ? attendances
        : { attendances: attendances?.attendees || [] };
    return this.post(`events/${eventId}/attendance/bulk`, payload, token);
  }

  async getPendingAttendance(token: Token) {
    return this.get("events/pending-attendance", token, pendingAttendanceSchema);
  }

  async getMeetingInfo(token: Token, code: string) {
    return this.get<MeetingInfoResponse>(
      `events/meeting/${code}`,
      token,
      meetingInfoSchema,
    );
  }
}

export default new ApiService();
