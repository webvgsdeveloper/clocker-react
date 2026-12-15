// src/components/common/Input.tsx
import {
  forwardRef,
  useId,
  useState,
  useEffect,
  cloneElement,
  type ChangeEvent,
  type FocusEvent,
  type ForwardedRef,
  type InputHTMLAttributes,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconProp } from "@fortawesome/fontawesome-svg-core";
import { motion } from "framer-motion";

type InputFocusEvent = FocusEvent<HTMLInputElement | HTMLSelectElement>;
type InputChangeEvent = ChangeEvent<HTMLInputElement | HTMLSelectElement>;

interface InputOption {
  value: string | number;
  label: ReactNode;
}

// Los atributos nativos (value, defaultValue, placeholder, readOnly,
// autoComplete, name, required, disabled, ...) se heredan de InputHTMLAttributes
// y se reenvían al control subyacente; onChange/onFocus/onBlur y type se
// redefinen con tipos propios del componente.
interface InputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "onFocus" | "onBlur" | "type"
  > {
  label?: ReactNode;
  icon?: IconProp;
  iconPosition?: "left" | "right";
  onIconClick?: MouseEventHandler;
  error?: ReactNode;
  variant?: "default" | "filled" | "outline" | "underlined";
  className?: string;
  containerClassName?: string;
  fullWidth?: boolean;
  type?: string;
  options?: InputOption[];
  children?: ReactNode;
  id?: string;
  animate?: boolean;
  isFocused?: boolean;
  onFocus?: (e: InputFocusEvent) => void;
  onBlur?: (e: InputFocusEvent) => void;
  onChange?: (e: InputChangeEvent) => void;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      icon,
      iconPosition = "left",
      onIconClick,
      error,
      variant = "default",
      className = "",
      containerClassName = "",
      fullWidth = true,
      type = "text",
      options = [],
      children,
      id,
      animate = false,
      isFocused: externalIsFocused,
      onFocus,
      onBlur,
      onChange,
      ...props
    }: InputProps,
    ref: ForwardedRef<HTMLInputElement>,
  ) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const [isFocused, setIsFocused] = useState(false);
    const [hasValue, setHasValue] = useState(
      !!(props.value || props.defaultValue),
    );
    useEffect(() => {
      setHasValue(!!(props.value || props.defaultValue));
    }, [props.value, props.defaultValue]);

    const baseInputStyles =
      "block w-full transition-all duration-200 outline-none focus:ring-2 appearance-none";

    const variants: Record<string, string> = {
      default:
        "border border-vgsgray/50 bg-vgswhite focus:border-vgsgray focus:ring-vgsgray/20 rounded-lg",
      filled:
        "border-transparent bg-gray-100 focus:bg-white focus:border-blue-500 focus:ring-blue-200 rounded-lg",
      outline:
        "border-2 border-blue-500 bg-transparent focus:ring-blue-100 rounded-lg",
      underlined:
        "border-b-2 border-gray-300 bg-transparent focus:border-blue-500 rounded-none px-0",
    };

    const errorStyles = error
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "";

    const getHorizontalPadding = () => {
      if (icon && iconPosition === "left") return "pl-10";
      return "pl-3";
    };

    const sharedClasses = `
      ${baseInputStyles}
      ${variants[variant]}
      ${errorStyles}
      ${getHorizontalPadding()}
      ${icon && iconPosition === "right" ? "pr-10" : "pr-3"}
      ${animate ? "pt-6 pb-2" : "py-2"}
      text-vgsblack placeholder-vgsgray
      ${className}
    `;

    const handleFocus = (e: InputFocusEvent) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: InputFocusEvent) => {
      setIsFocused(false);
      const val = (e.target as HTMLInputElement | HTMLSelectElement)?.value;
      if (val !== undefined) setHasValue(!!val);
      onBlur?.(e);
    };
    const handleChange = (e: InputChangeEvent) => {
      const val = e.target?.value;
      setHasValue(!!val);
      onChange?.(e);
    };

    const isFloating = isFocused || hasValue || type === "select";
    const labelLeftPos = icon && iconPosition === "left" ? "2.5rem" : "0.75rem";

    const effectiveIsFocused =
      externalIsFocused !== undefined ? externalIsFocused : isFocused;

    const child = children as ReactElement | undefined;

    return (
      <div
        className={`${fullWidth ? "w-full" : "w-auto"} ${containerClassName} relative`}
      >
        {label && !animate && (
          <label
            htmlFor={inputId}
            className="block mb-1.5 text-sm font-medium text-vgsblack cursor-pointer"
          >
            {label}
          </label>
        )}

        <div className="relative flex items-center">
          {label && animate && (
            <motion.label
              htmlFor={inputId}
              initial={false}
              animate={{
                y: isFloating ? -14 : 0,
                scale: isFloating ? 0.85 : 1,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={`absolute pointer-events-none z-20 origin-top-left transition-colors duration-300 ${
                effectiveIsFocused ? "text-vgsdarkblue font-bold" : "text-vgsgray"
              }`}
              style={{ left: labelLeftPos }}
            >
              {label}
            </motion.label>
          )}

          {icon && (
            <div
              onClick={onIconClick}
              className={`absolute ${iconPosition === "left" ? "left-3" : "right-3"} text-vgsgray cursor-pointer z-10`}
            >
              <FontAwesomeIcon icon={icon} />
            </div>
          )}

          {type === "select" ? (
            <select
              id={inputId}
              ref={ref as unknown as ForwardedRef<HTMLSelectElement>}
              className={sharedClasses}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onChange={handleChange}
              {...(props as Record<string, unknown>)}
            >
              {children
                ? children
                : options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
            </select>
          ) : child ? (
            <div className="w-full" id={inputId}>
              {cloneElement(child, {
                onFocus: (e: InputFocusEvent) => {
                  handleFocus(e);
                  child.props.onFocus?.(e);
                },
                onBlur: (e: InputFocusEvent) => {
                  handleBlur(e);
                  child.props.onBlur?.(e);
                },
                onChange: (e: InputChangeEvent) => {
                  handleChange(e);
                  child.props.onChange?.(e);
                },
              } as Partial<typeof child.props>)}
            </div>
          ) : (
            <input
              id={inputId}
              ref={ref}
              type={type}
              className={sharedClasses}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onChange={handleChange}
              {...props}
              placeholder={
                animate && !isFloating ? "" : (props.placeholder as string | undefined)
              }
            />
          )}
        </div>

        {error && (
          <p className="mt-1.5 text-sm text-red-600 font-medium">{error}</p>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
export default Input;
