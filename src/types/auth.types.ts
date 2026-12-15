import type { Id } from "./common.types";

export interface Workgroup {
  id: number;
  name?: string;
  role?: string;
  permissions?: string[];
}

// Backend uses user_id/rol, with optional id on some payloads.
export interface User {
  user_id: Id;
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

export interface Permission {
  id: Id;
  name: string;
  description?: string;
}

export interface LoginResponse {
  success?: boolean;
  token: string;
  user: User;
  error?: string;
}

export interface AdminUser {
  user_id?: Id;
  ROWID?: Id;
  cedula?: string;
  nombre?: string;
  rol?: string;
  is_active?: boolean;
  [key: string]: unknown;
}
