// src/schemas/reports.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// Payroll metrics: requires user_id per row and coerces minutes to catch invalid values early.
const metricRow = z.looseObject({
  user_id: idSchema,
  total_minutes: z.coerce.number().optional(),
  overrate_minutes: z.coerce.number().optional(),
});

export const metricsSchema = z.looseObject({ data: z.array(metricRow) });
