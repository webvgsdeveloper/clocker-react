// src/components/common/animations/containers.ts
import type { Variants } from "framer-motion";

// Animaciones para contenedores
export const staggerContainer = (
  staggerChildren = 0.1,
  delayChildren = 0,
): Variants => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
  exit: {
    opacity: 0,
    transition: { staggerChildren: 0.05, staggerDirection: -1 },
  },
});

export const panelVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

export const pageVariants: Variants = {
  initial: { opacity: 0, x: 4, scale: 0.99 },
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: {
      duration: 0.3,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.02,
    },
  },
  exit: {
    opacity: 0,
    scale: 1,
    transition: { duration: 0.2 },
  },
};

// Named-variants map selected via initial/animate/exit="…". The original object
// also carried a top-level `transition` key, but framer-motion ignores non-variant
// keys in a variants map, so it never applied; dropped here to keep behaviour
// identical while satisfying the Variants type.
export const modalSidePanel: Variants = {
  initial: { x: "100%", opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: "100%", opacity: 0 },
};

export const chatWindow: Variants = {
  hidden: { opacity: 0, scale: 0.8, y: 100, transformOrigin: "bottom right" },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring", stiffness: 260, damping: 20 },
  },
  exit: { opacity: 0, scale: 0.8, y: 50, transition: { duration: 0.2 } },
};

// Notification bell dropdown: opens from the top-right, staggers its items.
export const notificationDropdown: Variants = {
  hidden: { opacity: 0, y: -20, scale: 0.95, transformOrigin: "top right" },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 25,
      staggerChildren: 0.05,
      delayChildren: 0.1,
    },
  },
  exit: {
    opacity: 0,
    y: -20,
    scale: 0.95,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};
