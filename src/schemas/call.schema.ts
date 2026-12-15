// src/schemas/call.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// Validates incoming_call as an object so malformed payloads are dropped.
export const incomingCallSchema = z.looseObject({
  from: idSchema.optional(),
  callerId: idSchema.optional(),
  id: idSchema.optional(),
});
