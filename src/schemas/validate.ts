// src/schemas/validate.ts
import { z } from "zod";
import { ApiError } from "../types";

// Boundary validation helpers for HTTP responses and socket payloads.
// Schemas stay permissive (z.looseObject) so extra backend fields don't break consumers.

function describe(error: z.ZodError): string {
  try {
    return z.prettifyError(error);
  } catch {
    return error.issues.map((i) => `${i.path.join(".") || "(raíz)"}: ${i.message}`).join("; ");
  }
}

/** Validates data or throws ApiError (use for critical business data). */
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

/** Validates data or logs a dev warning and returns fallback (use for socket/optional data). */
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

/** Variant of parseOrWarn that returns null on validation failure. */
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
