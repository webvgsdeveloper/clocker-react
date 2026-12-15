// src/schemas/chat.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// chat/list y chat/messages/:id: la UI indexa por `id` en cada fila.
export const chatListSchema = z.looseObject({
  contacts: z.array(z.looseObject({ id: idSchema })),
});

export const messagesSchema = z.looseObject({
  messages: z.array(z.looseObject({ id: idSchema })),
});

// Payload de socket new_direct_message (fallo suave; el handler ya usa fallbacks).
export const newDirectMessageSchema = z.looseObject({
  sender_id: idSchema.optional(),
  sender_name: z.string().optional(),
  message: z.string().optional(),
});
export type NewDirectMessagePayload = z.infer<typeof newDirectMessageSchema>;
