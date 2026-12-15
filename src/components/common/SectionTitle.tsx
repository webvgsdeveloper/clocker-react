// src/components/common/SectionTitle.tsx
import type { HTMLAttributes } from "react";

type SectionTitleProps = HTMLAttributes<HTMLHeadingElement>;

const SectionTitle = ({ children, className = "", ...props }: SectionTitleProps) => (
  <h2 className={`text-base font-medium text-vgsblack ${className}`} {...props}>
    {children}
  </h2>
);

export default SectionTitle;
