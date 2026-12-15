// src/components/admin/ViewToggle.tsx
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faThLarge, faList } from "@fortawesome/free-solid-svg-icons";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import Button from "../common/Button";
import { DURATION, EASE_OUT } from "../common/animations";

const VIEWS: { mode: string; icon: IconProp; label: string }[] = [
  { mode: "grid", icon: faThLarge, label: "Grid view" },
  { mode: "table", icon: faList, label: "Table view" },
];

interface ViewToggleProps {
  value: string;
  onChange: (mode: string) => void;
}

const ViewToggle = ({ value, onChange }: ViewToggleProps) => (
  <div
    role="group"
    aria-label="View mode"
    className="relative flex rounded-lg border border-vgsblack/[0.08] bg-vgsgray/10 p-1"
  >
    {VIEWS.map(({ mode, icon, label }) => {
      const active = value === mode;
      return (
        <Button
          key={mode}
          onClick={() => onChange(mode)}
          variant="transparent"
          aria-pressed={active}
          title={label}
          className={`relative z-10 flex items-center gap-2 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
            active ? "text-vgsdarkblue" : "text-vgsblack/60 hover:text-vgsblack"
          }`}
        >
          {active && (
            <motion.div
              layoutId="viewToggle"
              className="absolute inset-0 rounded-md bg-vgswhite shadow-sm"
              transition={{ duration: DURATION.fast, ease: EASE_OUT }}
            />
          )}
          <span className="relative z-20">
            <FontAwesomeIcon icon={icon} />
          </span>
        </Button>
      );
    })}
  </div>
);

export default ViewToggle;
