// src/config/env.ts
import { z } from "zod";


const envSchema = z.looseObject({
  VITE_API_URL: z.string().min(1, "VITE_API_URL es requerida"),
  VITE_SOCKET_URL: z.string().min(1, "VITE_SOCKET_URL es requerida"),
  VITE_BASE_PATH: z.string().optional(),
  VITE_ALLOWED_IPS: z.string().optional(),
  VITE_TURN_URL: z.string().optional(),
  VITE_TURN_USERNAME: z.string().optional(),
  VITE_TURN_PASSWORD: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

function loadEnv(): Env {
  const result = envSchema.safeParse(import.meta.env);
  if (!result.success) {
    if (import.meta.env.DEV) {
      console.error(`[env] Variables de entorno inválidas\n${z.prettifyError(result.error)}`);
    }
    return import.meta.env as unknown as Env;
  }
  return result.data;
}

export const env: Env = loadEnv();
