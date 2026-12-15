// src/schemas/status.schema.ts
import { z } from "zod";
import { idSchema, pageMetaSchema } from "./common.schema";

// users/get-users: la UI mapea sobre `users`; cada fila necesita su id.
export const userListSchema = z.looseObject({
  users: z.array(z.looseObject({ user_id: idSchema })),
  meta: pageMetaSchema.optional(),
});

// users/my-status: `status` debe ser un objeto.
export const myStatusSchema = z.looseObject({
  status: z.looseObject({ user_id: idSchema.optional() }),
});

// status/history: la UI mapea sobre `history`; cada fila necesita su id.
export const historySchema = z.looseObject({
  history: z.array(z.looseObject({ history_id: idSchema })),
  meta: pageMetaSchema.optional(),
});
