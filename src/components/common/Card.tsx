// components/common/Card.tsx
import type { ReactNode } from "react";

interface CardProps {
  children?: ReactNode;
  className?: string;
}

const Card = ({ children, className = "" }: CardProps) => (
  <div
    className={`bg-vgswhite rounded-xl border border-vgsblack/8 shadow-sm p-6 ${className}`}
  >
    {children}
  </div>
);

export default Card;
