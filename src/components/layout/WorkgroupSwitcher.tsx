// src/components/layout/WorkgroupSwitcher.tsx
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPeopleGroup, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import Button from "../common/Button";
import Badge from "../common/Badge";
import Pin from "../common/Pin";
import { DURATION, EASE_OUT, RISE } from "../common/animations";
import { useAuth } from "../../contexts/AuthContext";

const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: -RISE },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.fast, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -RISE,
    transition: { duration: DURATION.fast, ease: EASE_OUT },
  },
};

interface WorkgroupSwitcherProps {
  compact?: boolean;
}

// Workgroup selector. In compact mode it shrinks to an icon button.
const WorkgroupSwitcher = ({ compact }: WorkgroupSwitcherProps) => {
  const { user, activeGroup, switchGroup } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user?.workgroups?.length) return null;

  const groupName = activeGroup?.name || "Select group";

  return (
    <div className="relative" ref={containerRef}>
      <Button
        onClick={() => setIsOpen((open) => !open)}
        variant="red"
        icon={faPeopleGroup}
        className={compact ? "h-9 w-9 px-0" : "w-full justify-between text-sm"}
        title={compact ? groupName : undefined}
        aria-label={`Workgroup: ${groupName}`}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {!compact && (
          <>
            <span className="min-w-0 flex-1 truncate text-left">{groupName}</span>
            <FontAwesomeIcon
              icon={faChevronDown}
              className={`transition-transform duration-150 ${isOpen ? "rotate-180" : ""}`}
            />
          </>
        )}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={dropdownVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute left-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-vgsblack/[0.08] bg-vgswhite shadow-xl"
          >
            <header className="border-b border-vgsblack/[0.08] bg-vgsgray/10 px-4 py-2">
              <p className="text-xs font-medium text-vgsblack/60">
                Your workspaces
              </p>
            </header>

            <ul className="max-h-60 overflow-y-auto" role="listbox">
              {user.workgroups.map((group) => {
                const isActive = activeGroup?.id === group.id;

                return (
                  <li key={group.id}>
                    <Button
                      onClick={() => {
                        switchGroup(group.id);
                        setIsOpen(false);
                      }}
                      className="w-full justify-start rounded-none border-none"
                      variant={isActive ? "transparent" : "gray"}
                      role="option"
                      aria-selected={isActive}
                    >
                      <Badge
                        variant="none"
                        size="md"
                        className={`relative w-full text-left text-xs font-medium capitalize ${
                          isActive ? "text-vgsred" : "text-vgsblack/70"
                        }`}
                      >
                        {isActive && (
                          <Pin
                            color="red"
                            size="xs"
                            position="top-right"
                            ping={false}
                          />
                        )}
                        <span className="block truncate">
                          {group.name}{" "}
                          <span className="opacity-60">- {group.role}</span>
                        </span>
                      </Badge>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WorkgroupSwitcher;
