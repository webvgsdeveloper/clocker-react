// Tipos base compartidos por el dominio.

/**
 * Los IDs llegan del backend y de Socket.io unas veces como number y otras
 * como string. No asumir uno solo: normalizar en la capa de entrada.
 * Ver RIESGO #1 del plan de migración.
 */
export type Id = string | number;
