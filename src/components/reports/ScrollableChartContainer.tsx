// src/components/reports/ScrollableChartContainer.tsx
import type { ReactNode } from "react";

interface ScrollableChartContainerProps {
  children?: ReactNode;
  minWidth?: number | string;
}

const ScrollableChartContainer = ({
  children,
  minWidth,
}: ScrollableChartContainerProps) => (
  <div className="custom-scrollbar mt-6 overflow-x-auto pb-4">
    <div style={{ minWidth: `${minWidth}px` }}>{children}</div>
  </div>
);

export default ScrollableChartContainer;
