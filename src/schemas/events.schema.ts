// src/schemas/events.schema.ts
import { z } from "zod";
import { idSchema, pageMetaSchema } from "./common.schema";

const eventRow = z.looseObject({ id: idSchema });

export const eventTypesSchema = z.looseObject({ data: z.array(eventRow) });
export const eventsListSchema = z.looseObject({
  data: z.array(eventRow),
  pagination: pageMetaSchema.optional(),
});
export const eventByIdSchema = z.looseObject({ data: eventRow });
export const meetingInfoSchema = z.looseObject({ data: z.looseObject({ id: idSchema }) });
export const pendingAttendanceSchema = z.looseObject({
  data: z.array(z.looseObject({ event_id: idSchema })),
});

// Socket: solo verifica que el payload sea objeto antes de guardarlo en estado.
export const eventPromptSchema = z.looseObject({
  id: idSchema.optional(),
  event_id: idSchema.optional(),
});
