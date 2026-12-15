// src/schemas/chat.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// UI indexes chat rows by id.
export const chatListSchema = z.looseObject({
  contacts: z.array(z.looseObject({ id: idSchema })),
});

export const messagesSchema = z.looseObject({
  messages: z.array(z.looseObject({ id: idSchema })),
});

// Soft-validated socket payload; handler provides fallbacks.
export const newDirectMessageSchema = z.looseObject({
  sender_id: idSchema.optional(),
  sender_name: z.string().optional(),
  message: z.string().optional(),
});
export type NewDirectMessagePayload = z.infer<typeof newDirectMessageSchema>;
