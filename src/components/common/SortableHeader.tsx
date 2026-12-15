// src/components/common/SortableHeader.tsx
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSort,
  faSortUp,
  faSortDown,
} from "@fortawesome/free-solid-svg-icons";
import type { ReactNode } from "react";

interface SortState {
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

interface SortableHeaderProps {
  label?: ReactNode;
  column: string;
  currentSort?: SortState | null;
  onSort: (column: string) => void;
  className?: string;
}

const SortableHeader = ({
  label,
  column,
  currentSort,
  onSort,
  className = "",
}: SortableHeaderProps) => {
  const isActive = currentSort?.sortBy === column;
  const isAsc = currentSort?.sortOrder === "ASC";

  return (
    <th
      scope="col"
      className={`py-3 bg-vgsgray/10 text-vgsblack/60 border-b border-vgsblack/[0.08] cursor-pointer group select-none transition-colors hover:bg-vgsgray/20 hover:text-vgsblack ${className}`}
      onClick={() => onSort(column)}
    >
      <div className="flex items-center justify-center gap-2">
        <span className="text-xs font-medium">{label}</span>
        <motion.div
          animate={{
            opacity: isActive ? 1 : 0.4,
            scale: isActive ? 1.1 : 1,
          }}
          className="text-[10px]"
        >
          <FontAwesomeIcon
            icon={!isActive ? faSort : isAsc ? faSortUp : faSortDown}
          />
        </motion.div>
      </div>
    </th>
  );
};

export default SortableHeader;
