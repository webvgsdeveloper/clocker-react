/**
 * Error tipado que lanza ApiService ante cualquier fallo (red, HTTP no-OK,
 * sesión expirada o respuesta del backend con `success: false`). Los
 * consumidores usan try/catch y leen `message` (y opcionalmente `status`).
 */
export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Type-guard para distinguir un ApiError de otros valores. */
export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}

/** Respuesta paginada estándar del backend. */
export interface PaginatedResponse<T> {
  data: T[];
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}
