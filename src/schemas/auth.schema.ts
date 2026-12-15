// src/schemas/auth.schema.ts
import { z } from "zod";
import { idSchema } from "./common.schema";

// Lo que el app realmente necesita de auth/login; el resto pasa sin validar.
export const loginSchema = z.looseObject({
  token: z.string(),
  user: z.looseObject({ user_id: idSchema }),
});
