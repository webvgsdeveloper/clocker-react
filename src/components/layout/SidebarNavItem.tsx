// src/components/layout/SidebarNavItem.tsx
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { ReactNode } from "react";
import { DURATION, EASE_OUT } from "../common/animations";

interface SidebarNavItemProps {
  icon: IconProp;
  label: ReactNode;
  active?: boolean;
  compact?: boolean;
  groupId: string;
  onClick: () => void;
}

// One navigation row. In compact mode only the icon shows and the label
// stays available to screen readers and as a tooltip. The active background is
// a shared-layout pill; its layoutId is scoped per section (groupId) so it
// slides between tabs of the same section but never jumps across sections.
const SidebarNavItem = ({
  icon,
  label,
  active,
  compact,
  groupId,
  onClick,
}: SidebarNavItemProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={active ? "page" : undefined}
    title={compact ? (typeof label === "string" ? label : undefined) : undefined}
    className={`relative flex h-9 w-full cursor-pointer items-center rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2 ${
      compact ? "justify-center" : "gap-3 px-3"
    } ${
      active
        ? "text-vgswhite"
        : "text-vgsblack/70 hover:bg-vgsgray/20 hover:text-vgsblack"
    }`}
  >
    {active && (
      <motion.div
        layoutId={`sidebar-pill-${groupId}`}
        className="absolute inset-0 rounded-lg bg-vgsdarkblue"
        transition={{ duration: DURATION.fast, ease: EASE_OUT }}
      />
    )}
    <FontAwesomeIcon
      icon={icon}
      fixedWidth
      className="relative z-10 shrink-0 text-base"
    />
    <span className={compact ? "sr-only" : "relative z-10 truncate"}>
      {label}
    </span>
  </button>
);

export default SidebarNavItem;
