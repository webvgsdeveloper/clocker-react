// components/common/Button.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import { motion, type HTMLMotionProps, type Variants } from "framer-motion";
import type { ReactNode } from "react";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref" | "children"> {
  children?: ReactNode;
  variant?: string;
  size?: "xs" | "md" | "lg";
  tittle?: string;
  icon?: IconProp | null;
  iconPosition?: "left" | "right";
  iconClassName?: string;
  animation?: string | string[] | null;
  entranceAnimation?: Variants | null;
}

const Button = ({
  children,
  onClick,
  variant = "blue",
  size = "md",
  disabled,
  className = "",
  tittle = "",
  title,
  type = "button",
  icon = null,
  iconPosition = "left",
  iconClassName = "",
  animation = null,
  entranceAnimation = null,
  ...props
}: ButtonProps) => {
  const baseStyles =
    "inline-flex items-center justify-center cursor-pointer rounded-lg font-medium gap-2 transition-[background-color,color,box-shadow,transform] duration-150 ease-out focus:outline-none active:scale-[0.98] disabled:active:scale-100";

  const sizes: Record<string, string> = {
    xs: "px-2.5 py-1 text-xs",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  };

  const variants: Record<string, string> = {
    blue: "bg-vgsdarkblue text-vgswhite enabled:hover:bg-vgsdarkblue/90 focus-visible:ring-vgsdarkblue disabled:bg-vgsdarkblue focus-visible:ring-2 focus-visible:ring-offset-2",
    green: "bg-green-500 text-vgswhite hover:bg-green-600 focus-visible:ring-green-600 disabled:bg-green-100 focus-visible:ring-2 focus-visible:ring-offset-2",
    yellow: "bg-yellow-500 text-vgswhite hover:bg-yellow-600 focus-visible:ring-yellow-600 disabled:bg-yellow-100 focus-visible:ring-2 focus-visible:ring-offset-2",
    orange: "bg-orange-500 text-vgswhite hover:bg-orange-600 focus-visible:ring-orange-600 disabled:bg-orange-100 focus-visible:ring-2 focus-visible:ring-offset-2",
    purple: "bg-purple-500 text-vgswhite hover:bg-purple-600 focus-visible:ring-purple-600 disabled:bg-purple-100 focus-visible:ring-2 focus-visible:ring-offset-2",
    pink: "bg-pink-500 text-vgswhite hover:bg-pink-600 focus-visible:ring-pink-600 disabled:bg-pink-100 focus-visible:ring-2 focus-visible:ring-offset-2",
    cyan: "bg-cyan-600 text-vgswhite hover:bg-cyan-700 focus-visible:ring-cyan-600 disabled:bg-cyan-100 focus-visible:ring-2 focus-visible:ring-offset-2",
    gray: "bg-vgsgray/20 text-vgsblack hover:bg-vgsgray/40 focus-visible:ring-vgsgray disabled:bg-vgsgray/50 focus-visible:ring-2 focus-visible:ring-offset-2",
    black: "bg-vgsblack text-vgswhite hover:bg-vgsblack/70 focus-visible:ring-vgsblack disabled:bg-vgsblack/50 focus-visible:ring-2 focus-visible:ring-offset-2",
    white: "bg-vgswhite text-vgsdarkblue hover:bg-vgsgray/20 focus-visible:ring-vgsgray/99 disabled:bg-vgsgray/99 focus-visible:ring-2 focus-visible:ring-offset-2",
    red: "bg-vgsred text-vgswhite hover:bg-vgsred/70 focus-visible:ring-vgsred disabled:bg-vgsred/60 focus-visible:ring-2 focus-visible:ring-offset-2",
    transparent: "bg-transparent text-vgsblack hover:bg-vgsgray/20 disabled:bg-transparent",
    active: "bg-vgsdarkblue text-vgswhite focus-visible:ring-vgsdarkblue focus-visible:ring-2 focus-visible:ring-offset-2",
  };

  // Hover motion stays within a pixel; press feedback lives in baseStyles.
  // Keys are kept so existing `animation` props keep working.
  const lift = "enabled:hover:-translate-y-px";
  const animations: Record<string, string> = {
    grow: lift,
    translate: lift,
    shrink: "",
    pulse: "",
    pop: "",
    gradient: "hover-gradient",
  };

  const getSelectedAnimations = () => {
    if (!animation) return "";
    const animArray = Array.isArray(animation)
      ? animation
      : animation.split(" ");
    return animArray.map((anim) => animations[anim.trim()] || "").join(" ");
  };

  const selectedAnimations = getSelectedAnimations();

  const motionProps: HTMLMotionProps<"button"> = entranceAnimation
    ? {
        initial: "hidden",
        animate: "visible",
        exit: "exit",
        variants: entranceAnimation,
      }
    : {};

  const selectedSize = sizes[size] || sizes.md;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${selectedSize} ${variants[variant] || variants.blue} ${selectedAnimations} ${className}`}
      title={title || tittle}
      {...motionProps}
      {...props}
    >
      {icon && iconPosition === "left" && (
        <FontAwesomeIcon icon={icon} className={iconClassName} />
      )}

      {children}

      {icon && iconPosition === "right" && (
        <FontAwesomeIcon icon={icon} className={iconClassName} />
      )}
    </motion.button>
  );
};

export default Button;
