import type { Id } from "./common.types";

/**
 * Grupo de trabajo al que pertenece el usuario. El rol y los permisos son
 * por-grupo; `permissions` es una lista de nombres de permiso (strings).
 */
export interface Workgroup {
  id: number;
  name?: string;
  role?: string;
  permissions?: string[];
}

/**
 * Usuario autenticado. El backend usa `user_id` y `rol` (no `id`/`role`).
 * Campos adicionales se agregan al migrar los consumidores (Fases 4-5).
 */
export interface User {
  user_id: Id;
  // Algunos payloads del backend exponen también `id` además de `user_id`.
  id?: Id;
  cedula?: string;
  nombre?: string;
  name?: string;
  email?: string;
  rol?: string;
  foto?: string | null;
  avatar?: string | null;
  profile_picture?: string | null;
  workgroups?: Workgroup[];
}

/** Permiso del catálogo global (users/permissions/all). */
export interface Permission {
  id: Id;
  name: string;
  description?: string;
}

/** Respuesta de auth/login (incluye el patrón heredado success/error). */
export interface LoginResponse {
  success?: boolean;
  token: string;
  user: User;
  error?: string;
}

/**
 * Usuario para la gestión de usuarios del panel admin (DTO snake_case de la
 * API, superconjunto flexible: is_active / ROWID además de los campos base).
 */
export interface AdminUser {
  user_id?: Id;
  ROWID?: Id;
  cedula?: string;
  nombre?: string;
  rol?: string;
  is_active?: boolean;
  [key: string]: unknown;
}
