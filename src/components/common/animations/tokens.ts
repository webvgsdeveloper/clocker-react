// src/components/common/animations/tokens.ts
// Single source of truth for motion timing across the app.
export const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const DURATION = {
  fast: 0.15,
  base: 0.3,
  enter: 0.4,
} as const;

export const STAGGER = 0.05;

// Distance (px) elements travel when entering.
export const RISE = 8;
