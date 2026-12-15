import { useState } from "react";
import { saveAs } from "file-saver";
import api from "../../services/api";
import { useNotification } from "../../contexts/NotificationContext";
import type { ReportFilters } from "../../types";

export default function useReportExport(token: string | null) {
  const { addNotification } = useNotification();
  const [isExporting, setIsExporting] = useState(false);

  const exportReport = async (filters: ReportFilters) => {
    setIsExporting(true);
    try {
      const blob = await api.exportExcel(token, filters);
      saveAs(blob, `Team_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (error) {
      addNotification("Export report", (error as Error).message, "error");
    } finally {
      setIsExporting(false);
    }
  };

  return { exportReport, isExporting };
}
