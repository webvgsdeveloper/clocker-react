// src/schemas/status.schema.ts
import { z } from "zod";
import { idSchema, pageMetaSchema } from "./common.schema";

export const userListSchema = z.looseObject({
  users: z.array(z.looseObject({ user_id: idSchema })),
  meta: pageMetaSchema.optional(),
});

export const myStatusSchema = z.looseObject({
  status: z.looseObject({ user_id: idSchema.optional() }),
});

export const historySchema = z.looseObject({
  history: z.array(z.looseObject({ history_id: idSchema })),
  meta: pageMetaSchema.optional(),
});
