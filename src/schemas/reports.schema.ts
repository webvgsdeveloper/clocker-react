// src/schemas/reports.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// reports/metrics y users/my-stats (nómina). Cada fila necesita su clave de
// agrupación (user_id); los minutos deben ser numéricos: si el backend manda
// basura en un campo de pago, falla ruidoso en vez de calcular mal.
const metricRow = z.looseObject({
  user_id: idSchema,
  total_minutes: z.coerce.number().optional(),
  overrate_minutes: z.coerce.number().optional(),
});

export const metricsSchema = z.looseObject({ data: z.array(metricRow) });
