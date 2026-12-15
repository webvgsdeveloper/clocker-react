// src/components/reports/EmptyChartState.tsx
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInbox } from "@fortawesome/free-solid-svg-icons";

interface EmptyChartStateProps {
  message?: string;
}

const EmptyChartState = ({
  message = "No data available for this period",
}: EmptyChartStateProps) => (
  <div className="h-80 flex flex-col items-center justify-center text-vgsgray/60 gap-3 border border-dashed border-vgsgray/20 rounded-xl mt-6">
    <FontAwesomeIcon icon={faInbox} size="2xl" />
    <p className="text-sm font-medium">{message}</p>
  </div>
);

export default EmptyChartState;
