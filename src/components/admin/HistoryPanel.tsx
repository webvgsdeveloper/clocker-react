// components/admin/HistoryPanel.tsx
import { useState, useEffect, useCallback, memo } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import { formatDuration, formatDateTime, shortenName } from "../../utils/formatters";
import { STATUS_CONFIG } from "../layout/statusConfig";
import FilterBar, { type AdminFilterState } from "./FilterBar";
import StatusBadge from "../common/StatusBadge";
import Pagination from "../common/Pagination";
import { useNotification } from "../../contexts/NotificationContext";
import { staggerContainer, historyRowVariants } from "../common/animations";
import type { Id } from "../../types";

const containerVariants = staggerContainer(0.08);

interface HistoryRecord {
  history_id?: Id;
  status?: string;
  nombre?: string;
  started_at?: string;
  ended_at?: string | null;
  duration_minutes?: number | null;
}

interface HistoryMeta {
  total_records: number;
  total_pages: number;
}

interface HistoryData {
  history: HistoryRecord[];
  meta: HistoryMeta;
}

const EMPTY_META: HistoryMeta = { total_records: 0, total_pages: 0 };
const ITEMS_PER_PAGE = 10;

// Mirrors StatusBadge's normalization so the timeline dot shares its colors.
const statusConfigFor = (status?: string) => {
  let key = status ? status.trim().toLowerCase() : "offline";
  if (key === "meeting" || key === "team") key = "team_meeting";
  return STATUS_CONFIG[key] || STATUS_CONFIG.default;
};

interface HistoryTimelineItemProps {
  record: HistoryRecord;
  isLast?: boolean;
}

const HistoryTimelineItem = memo(
  ({ record, isLast }: HistoryTimelineItemProps) => {
    const config = statusConfigFor(record.status);
    return (
      <motion.li
        variants={historyRowVariants}
        layout
        className="relative flex gap-4 border-b border-vgsgray/40 py-4 first:pt-0 last:border-b-0 last:pb-0"
      >
        <div className="flex flex-col items-center">
          <span
            className={`mt-1 h-3 w-3 shrink-0 rounded-full border ${config.classes}`}
          />
          {!isLast && <span className="mt-1 w-px flex-1 bg-vgsgray/30" />}
        </div>

        <div className="flex flex-1 justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p
              title={record.nombre}
              className="font-medium capitalize text-vgsblack"
            >
              {shortenName(record.nombre)}
            </p>
            <StatusBadge status={record.status} />
          </div>

          <div className="flex flex-wrap items-center gap-x-2 text-xs text-vgsblack/60">
            <span className="tabular-nums">
              {formatDateTime(record.started_at)}
            </span>
            <span className="text-vgsblack/30">&rarr;</span>
            {record.ended_at ? (
              <span className="tabular-nums">
                {formatDateTime(record.ended_at)}
              </span>
            ) : (
              <span className="font-medium text-green-600">In progress</span>
            )}
            {record.duration_minutes !== null && (
              <>
                <span className="text-vgsblack/30">&middot;</span>
                <span className="tabular-nums">
                  {formatDuration(record.duration_minutes ?? null)}
                </span>
              </>
            )}
          </div>
        </div>
      </motion.li>
    );
  },
);

HistoryTimelineItem.displayName = "HistoryTimelineItem";

const EmptyHistoryState = () => (
  <motion.div
    variants={historyRowVariants}
    className="rounded-xl border-2 border-dashed border-vgsgray/40 bg-vgsgray/10 py-16 text-center text-vgsblack/60"
  >
    No records found
  </motion.div>
);

interface HistoryPanelProps {
  token: string | null;
}

const emptyFilters = (): AdminFilterState => ({
  nombre: "",
  cedula: "",
  estado: "",
  fechaInicio: null,
  fechaFin: null,
});

const HistoryPanel = ({ token }: HistoryPanelProps) => {
  const { showLoading, hideLoading } = useNotification();

  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<AdminFilterState>(emptyFilters);
  const [debouncedFilters, setDebouncedFilters] =
    useState<AdminFilterState>(filters);

  const handleFilterChange = useCallback(
    (key: string, value: string | Date | null | undefined) => {
      setFilters((prev) => ({ ...prev, [key]: value }) as typeof prev);
    },
    [],
  );

  const handleClearFilters = useCallback(() => {
    setFilters(emptyFilters());
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedFilters(filters);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [filters]);

  const {
    data: historyData,
    isFetching: loading,
  } = useQuery<HistoryData>({
    queryKey: ["history", debouncedFilters, currentPage],
    enabled: !!token,
    queryFn: async () => {
      const fechaInicio = debouncedFilters.fechaInicio;
      const fechaFin = debouncedFilters.fechaFin;
      const params = {
        nombre: debouncedFilters.nombre || null,
        cedula: debouncedFilters.cedula || null,
        estado: debouncedFilters.estado || null,
        start_date: fechaInicio?.toISOString() || null,
        end_date: fechaFin?.toISOString() || null,
        page: currentPage,
        limit: ITEMS_PER_PAGE,
      };

      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== null && v !== "" && v !== undefined,
        ),
      );

      const response = await api.getHistory(
        token,
        cleanParams as Parameters<typeof api.getHistory>[1],
      );

      const historyList: HistoryRecord[] =
        response.history || response.data || [];
      const rawMeta = response.meta || response.pagination || {};
      const totalRecords =
        rawMeta.total_records ??
        rawMeta.totalRecords ??
        rawMeta.total ??
        rawMeta.count ??
        historyList.length;
      const totalPages =
        rawMeta.total_pages ??
        rawMeta.totalPages ??
        rawMeta.pages ??
        (totalRecords > 0 ? Math.ceil(totalRecords / ITEMS_PER_PAGE) : 1);

      return {
        history: historyList,
        meta: {
          total_records: Number(totalRecords) || historyList.length,
          total_pages: Number(totalPages) || 1,
        },
      };
    },
  });

  const history = historyData?.history ?? [];
  const meta = historyData?.meta ?? EMPTY_META;

  // Drive the global loader overlay from the query's fetching state.
  useEffect(() => {
    const loaderId = "fetch-history";
    if (loading) {
      showLoading(loaderId, "History", "Searching records...");
    } else {
      hideLoading(loaderId);
    }
  }, [loading, showLoading, hideLoading]);

  return (
    <section className="space-y-6">
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        onClear={handleClearFilters}
        showStatusFilter={true}
        showDateFilter={true}
      />

      <main className="min-h-125">
        {loading ? (
          <div className="py-12 text-center text-sm text-vgsblack/50">
            Fetching history records...
          </div>
        ) : (
          <div className="flex flex-col space-y-4">
            <AnimatePresence mode="wait">
              {history.length > 0 ? (
                <motion.ol
                  key={`${JSON.stringify(debouncedFilters)}-${currentPage}`}
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="rounded-xl border border-vgsgray/30 bg-vgswhite p-5 shadow-xs"
                >
                  {history.map((record, index) => (
                    <HistoryTimelineItem
                      key={record.history_id}
                      record={record}
                      isLast={index === history.length - 1}
                    />
                  ))}
                </motion.ol>
              ) : (
                <EmptyHistoryState key="empty" />
              )}
            </AnimatePresence>

            {history.length > 0 && (
              <footer className="pt-4">
                <Pagination
                  currentPage={currentPage}
                  totalPages={meta.total_pages || 1}
                  onPageChange={setCurrentPage}
                  totalRecords={meta.total_records}
                  currentCount={history.length}
                  unit="records"
                />
              </footer>
            )}
          </div>
        )}
      </main>
    </section>
  );
};

export default HistoryPanel;
