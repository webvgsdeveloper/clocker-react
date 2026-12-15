// src/schemas/validate.ts
import { z } from "zod";
import { ApiError } from "../types";

/**
 * Helpers de validación en los límites (respuestas HTTP y payloads de socket).
 *
 * Política por criticidad:
 * - `parseOrThrow`: fallo RUIDOSO. Para datos de negocio (nómina, usuarios,
 *   eventos). Si la respuesta no cumple el esquema, lanza `ApiError` para que
 *   el error sea visible en vez de propagar datos corruptos.
 * - `parseOrWarn`: fallo SUAVE. Para payloads de socket y datos cosméticos.
 *   Si el payload no cumple, avisa (solo en dev) y devuelve un fallback, sin
 *   tumbar la conexión ni la UI.
 *
 * Los esquemas son permisivos a propósito (`z.looseObject`, `.optional()`,
 * `.nullable()`): añadir campos en el backend nunca rompe; solo rompe quitar o
 * cambiar el tipo de un campo que el frontend consume.
 */

/** Construye un mensaje legible de los problemas de validación de Zod. */
function describe(error: z.ZodError): string {
  try {
    return z.prettifyError(error);
  } catch {
    return error.issues.map((i) => `${i.path.join(".") || "(raíz)"}: ${i.message}`).join("; ");
  }
}

/**
 * Valida `data` contra `schema`. Si falla, lanza `ApiError` (fallo ruidoso).
 * Úsalo para datos de negocio que no deben propagarse corruptos.
 */
export function parseOrThrow<T>(schema: z.ZodType<T>, data: unknown, context: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    if (import.meta.env.DEV) {
      console.error(`[schema] ${context}: respuesta inválida\n${describe(result.error)}`);
    }
    throw new ApiError(`Respuesta inválida del servidor (${context})`);
  }
  return result.data;
}

/**
 * Valida `data` contra `schema`. Si falla, avisa (solo en dev) y devuelve
 * `fallback` (fallo suave). Úsalo para payloads de socket y datos opcionales.
 */
export function parseOrWarn<T>(
  schema: z.ZodType<T>,
  data: unknown,
  fallback: T,
  context: string,
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    if (import.meta.env.DEV) {
      console.warn(`[schema] ${context}: payload inesperado, usando fallback\n${describe(result.error)}`);
    }
    return fallback;
  }
  return result.data;
}

/**
 * Variante de `parseOrWarn` sin fallback: devuelve `null` si no valida.
 * Útil cuando el consumidor ya trata el caso nulo (p. ej. descartar un evento).
 */
export function parseOrNull<T>(schema: z.ZodType<T>, data: unknown, context: string): T | null {
  const result = schema.safeParse(data);
  if (!result.success) {
    if (import.meta.env.DEV) {
      console.warn(`[schema] ${context}: payload inesperado, descartado\n${describe(result.error)}`);
    }
    return null;
  }
  return result.data;
}
