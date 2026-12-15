// components/common/Badge.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import type { ElementType, MouseEventHandler, ReactNode } from "react";

interface BadgeProps {
  children?: ReactNode;
  variant?: string;
  size?: string;
  rounded?: "full" | "md" | "none";
  outline?: boolean;
  icon?: IconProp | null;
  iconPosition?: "left" | "right";
  iconSize?: string | null;
  href?: string | null;
  onClick?: MouseEventHandler;
  className?: string;
  title?: string;
  [key: string]: unknown;
}

const Badge = ({
  children,
  variant = "blue",
  size = "md",
  rounded = "full",
  outline = false,
  icon = null,
  iconPosition = "left",
  iconSize = null,
  href = null,
  onClick,
  className = "",
  title = "",
  ...props
}: BadgeProps) => {
  const baseStyles =
    "inline-flex items-center justify-center font-medium transition-colors duration-150 capitalize";

  const sizes: Record<string, string> = {
    xs: "px-1.5 py-0.5 text-[10px] gap-1",
    sm: "px-2 py-0.5 text-xs gap-1",
    md: "px-2.5 py-1 text-sm gap-1.5",
    lg: "px-3 py-1.5 text-base gap-1.5",
    xl: "px-4 py-2 text-lg gap-2",
    "2xl": "px-5 py-2.5 text-xl gap-2.5",
    "3xl": "px-6 py-3 text-2xl gap-3",
    "4xl": "px-8 py-4 text-4xl gap-4",
  };

  const iconSizesMap: Record<string, string> = {
    xs: "text-[9px]",
    sm: "text-[10px]",
    md: "text-sm",
    lg: "text-base",
    xl: "text-lg",
    "2xl": "text-xl",
    "3xl": "text-2xl",
    "4xl": "text-4xl",
  };

  const finalIconSize = iconSize || iconSizesMap[size] || "text-current";

  const rounding: Record<string, string> = {
    full: "rounded-full",
    md: "rounded-md",
    none: "rounded-none",
  };

  const variants: Record<string, string> = {
    green: outline
      ? "border border-green-600 text-green-500"
      : "bg-green-500 text-vgswhite",
    gray: outline
      ? "border border-vgsgray/20 text-vgsblack"
      : "bg-vgsgray/20 text-vgsblack",
    red: outline
      ? "border border-vgsred text-vgsred"
      : "bg-vgsred/90 text-vgswhite",
    blue: outline
      ? "border border-vgsdarkblue text-vgsdarkblue"
      : "bg-vgsdarkblue/20 text-vgsdarkblue",
    purple: outline
      ? "border border-purple-600 text-purple-600"
      : "bg-purple-100 text-purple-800",
    teal: outline
      ? "border border-teal-600 text-teal-600"
      : "bg-teal-600 text-vgswhite",
    none: outline ? "text-vgsgray border border-vgsgray/30" : "text-vgsgray",
  };

  const interactionStyles =
    href || onClick
      ? "cursor-pointer hover:opacity-80 active:scale-[0.98]"
      : "cursor-default";

  const combinedClasses = `
    ${baseStyles}
    ${sizes[size]}
    ${rounding[rounded]}
    ${variants[variant] || variants.blue}
    ${interactionStyles}
    ${className}
  `.trim();

  const Component: ElementType = href ? "a" : "span";

  const renderIcon = () => (
    <FontAwesomeIcon icon={icon as IconProp} className={finalIconSize} />
  );

  return (
    <Component
      href={href ?? undefined}
      onClick={onClick}
      className={combinedClasses}
      title={title}
      {...props}
    >
      {icon && iconPosition === "left" && renderIcon()}

      {children}

      {icon && iconPosition === "right" && renderIcon()}
    </Component>
  );
};

export default Badge;
