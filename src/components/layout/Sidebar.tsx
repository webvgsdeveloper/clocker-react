// src/components/layout/Sidebar.tsx
import { useEffect, useMemo, type ReactNode } from "react";
import { motion } from "framer-motion";
import { faAnglesLeft, faAnglesRight, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import { sidebarVariants, sidebarTransition } from "../common/animations";
import IconButton from "../common/IconButton";
import SidebarNavItem from "./SidebarNavItem";
import SidebarStatus from "./SidebarStatus";
import WorkgroupSwitcher from "./WorkgroupSwitcher";
import AccountPanel from "./AccountPanel";
import { useMediaQuery } from "../../hooks/useMediaQuery";

export interface SidebarTab {
  id: string;
  label: ReactNode;
  icon: IconProp;
  group: string;
}

interface SidebarGroup {
  id: string;
  label?: string;
  tabs: SidebarTab[];
}

const GROUP_LABELS: Record<string, string> = {
  personal: "Personal",
  team: "Team",
  reports: "Reports",
};

// Groups tabs by their `group`, keeping the order they were declared in.
const groupTabs = (tabs: SidebarTab[]): SidebarGroup[] =>
  tabs.reduce<SidebarGroup[]>((groups, tab) => {
    const group = groups.find(({ id }) => id === tab.group);
    if (group) {
      group.tabs.push(tab);
    } else {
      groups.push({
        id: tab.group,
        label: GROUP_LABELS[tab.group],
        tabs: [tab],
      });
    }
    return groups;
  }, []);

interface SidebarProps {
  tabs: SidebarTab[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  collapsed?: boolean;
  onToggleCollapsed: () => void;
  mobileOpen?: boolean;
  onMobileClose: () => void;
}

const Sidebar = ({
  tabs,
  activeTab,
  onTabChange,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onMobileClose,
}: SidebarProps) => {
  // The icon rail only exists on desktop; the mobile drawer is always full.
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const compact = collapsed && isDesktop;
  const groups = useMemo(() => groupTabs(tabs), [tabs]);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onMobileClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onMobileClose]);

  const handleSelect = (tabId: string) => {
    onTabChange(tabId);
    onMobileClose();
  };

  return (
    <>
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-vgsblack/40 lg:hidden"
        />
      )}

      <motion.aside
        aria-label="Main"
        variants={sidebarVariants}
        initial={false}
        animate={compact ? "collapsed" : "expanded"}
        transition={sidebarTransition}
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-vgsblack/[0.08] bg-vgswhite transition-transform duration-300 ease-out lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div
          className={`flex h-14 shrink-0 items-center border-b border-vgsblack/[0.08] ${
            compact ? "justify-center" : "justify-between px-4"
          }`}
        >
          {compact ? (
            <img src="images/icon.svg" alt="Clocker" className="h-7 w-7" />
          ) : (
            <div className="flex items-center gap-3">
              <img src="images/logo.svg" alt="Clocker" className="w-20" />
              <span
                className="hidden h-6 w-px bg-vgsblack/[0.08] lg:block"
                aria-hidden="true"
              />
              <span className="hidden whitespace-nowrap text-xs font-medium text-vgsred lg:block">
                Office Live Hub
              </span>
            </div>
          )}
          <IconButton
            icon={faXmark}
            label="Close menu"
            onClick={onMobileClose}
            className="lg:hidden"
          />
        </div>

        <div className="shrink-0 px-3 pt-3">
          <WorkgroupSwitcher compact={compact} />
        </div>

        <nav
          aria-label="Sections"
          className="no-scrollbar flex-1 overflow-y-auto px-3 py-4"
        >
          {groups.map((group, index) => (
            <div key={group.id} className={index > 0 ? "mt-6" : ""}>
              {compact ? (
                index > 0 && (
                  <div
                    className="mx-2 mb-3 border-t border-vgsblack/[0.08]"
                    aria-hidden="true"
                  />
                )
              ) : (
                <p className="mb-2 px-3 text-xs font-medium text-vgsblack/60">
                  {group.label}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.tabs.map((tab) => (
                  <li key={tab.id}>
                    <SidebarNavItem
                      icon={tab.icon}
                      label={tab.label}
                      active={activeTab === tab.id}
                      compact={compact}
                      groupId={group.id}
                      onClick={() => handleSelect(tab.id)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 space-y-3 border-t border-vgsblack/[0.08] p-3">
          <SidebarStatus
            compact={compact}
            onClick={() => handleSelect("my_status")}
          />
          <AccountPanel compact={compact} />
          <IconButton
            icon={collapsed ? faAnglesRight : faAnglesLeft}
            label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={onToggleCollapsed}
            aria-expanded={!collapsed}
            className="hidden lg:flex"
          />
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
