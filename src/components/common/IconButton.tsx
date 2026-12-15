// src/components/common/IconButton.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { ButtonHTMLAttributes } from "react";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconProp;
  label?: string;
  hoverClassName?: string;
}

// Square, icon-only button. `label` is both the tooltip and the accessible name.
const IconButton = ({
  icon,
  label,
  onClick,
  hoverClassName = "hover:text-vgsblack",
  className = "",
  ...props
}: IconButtonProps) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-vgsblack/70 transition-colors duration-150 hover:bg-vgsgray/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vgsdarkblue focus-visible:ring-offset-2 ${hoverClassName} ${className}`}
    {...props}
  >
    <FontAwesomeIcon icon={icon} />
  </button>
);

export default IconButton;
