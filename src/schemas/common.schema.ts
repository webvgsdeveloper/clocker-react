// src/schemas/common.schema.ts
import { z } from "zod";

/** Backend alternates numeric and string IDs across endpoints. */
export const idSchema = z.union([z.number(), z.string()]);
export type Id = z.infer<typeof idSchema>;

/** Common response envelope; looseObject preserves endpoint-specific keys. */
export const envelopeSchema = z.looseObject({
  success: z.boolean().optional(),
  error: z.string().optional(),
});
export type ApiEnvelope = z.infer<typeof envelopeSchema>;

/** Pagination metadata (found under `meta` or `pagination`; coerces numeric strings). */
export const pageMetaSchema = z.looseObject({
  page: z.coerce.number().optional(),
  limit: z.coerce.number().optional(),
  total: z.coerce.number().optional(),
  totalPages: z.coerce.number().optional(),
  hasNextPage: z.boolean().optional(),
  hasPrevPage: z.boolean().optional(),
});
export type PageMeta = z.infer<typeof pageMetaSchema>;

export const isoDateSchema = z.string();

/** Coerces numeric report values from strings if needed. */
export const numericSchema = z.coerce.number();
