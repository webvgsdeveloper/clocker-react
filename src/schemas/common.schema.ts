// src/schemas/common.schema.ts
import { z } from "zod";

/**
 * Esquemas compartidos por todos los endpoints, anclados a respuestas reales
 * del backend (capturadas en Fase 0.5), no a suposiciones.
 */

/**
 * Identificador de entidad. El backend es inconsistente: `event.id` llega como
 * número, pero `user_id` llega como string numérico ("1"). Se acepta ambos.
 */
export const idSchema = z.union([z.number(), z.string()]);
export type Id = z.infer<typeof idSchema>;

/**
 * Sobre común. Todas las respuestas traen `success`; los datos van bajo una
 * clave por endpoint (`users`, `data`, `history`, …). `looseObject` conserva
 * esas claves extra sin listarlas aquí.
 */
export const envelopeSchema = z.looseObject({
  success: z.boolean().optional(),
  error: z.string().optional(),
});
export type ApiEnvelope = z.infer<typeof envelopeSchema>;

/**
 * Metadatos de paginación. Dos formas reales observadas, con las MISMAS claves:
 * - `users/get-users` y `status/history` → bajo la clave `meta`.
 * - `events` → bajo la clave `pagination` (sin `hasNextPage`/`hasPrevPage`).
 * Nombres reales: `page`, `limit`, `total`, `totalPages` (no `total_records`).
 * `coerce` por si algún conteo llegara como string numérico.
 */
export const pageMetaSchema = z.looseObject({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  total: z.coerce.number().optional(),
  totalPages: z.coerce.number().optional(),
  hasNextPage: z.boolean().optional(),
  hasPrevPage: z.boolean().optional(),
});
export type PageMeta = z.infer<typeof pageMetaSchema>;

/** Fecha ISO del backend (p. ej. "2026-12-14T19:53:42.651Z"), como string. */
export const isoDateSchema = z.string();

/**
 * Minutos/horas de los reportes. Reales como `number` (p. ej. 1193.71), pero se
 * usa `coerce` por resiliencia: el reducer de nómina ya coacciona a número.
 */
export const numericSchema = z.coerce.number();
