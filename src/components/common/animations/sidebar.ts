// src/components/common/animations/sidebar.ts
import type { Transition, Variants } from "framer-motion";
import { DURATION, EASE_OUT } from "./tokens";

// Desktop rail width in px matching w-64 / w-16.
export const sidebarVariants: Variants = {
  expanded: { width: 256 },
  collapsed: { width: 64 },
};

export const sidebarTransition: Transition = {
  duration: DURATION.base,
  ease: EASE_OUT,
};
