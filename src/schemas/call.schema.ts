// src/schemas/call.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// Socket incoming_call: el handler deriva callerId de from/callerId/id sin
// optional-chaining, así que basta verificar que el payload sea objeto; si no,
// se descarta (nada de modal de llamada fantasma).
export const incomingCallSchema = z.looseObject({
  from: idSchema.optional(),
  callerId: idSchema.optional(),
  id: idSchema.optional(),
});
