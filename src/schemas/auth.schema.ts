// src/schemas/auth.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// Only validates fields required at login; extra fields pass through.
export const loginSchema = z.looseObject({
  token: z.string(),
  user: z.looseObject({ user_id: idSchema }),
});
