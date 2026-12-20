"use client";

import React, { useState, useEffect, useCallback } from "react";
import { RefreshCw } from "lucide-react";
import { monitoringApi, SystemEventRecord } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTableQueryState, PaginationMeta } from "@/hooks/use-table-query-state";
import { DataTableToolbar, DataTablePagination, DataTableLoading, DataTableEmptyState } from "@/components/data-table";

export default function SystemEventsPage() {
  const [events, setEvents] = useState<SystemEventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 25,
    totalRecords: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const {
    search,
    filters,
    queryParams,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch,
    setFilter,
    clearAll,
    nextAbortSignal,
  } = useTableQueryState({
    defaultLimit: 25,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
    filterKeys: ["category", "severity"],
  });

  const fetchEvents = useCallback(
    async (isSilent = false) => {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      try {
        const signal = nextAbortSignal();
        const res = await monitoringApi.getSystemEvents(queryParams, undefined, undefined, undefined, signal);
        if (res.success && Array.isArray(res.data)) {
          setEvents(res.data);
          if (res.pagination) setPagination(res.pagination);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.error("Failed to load system events:", err);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [queryParams, nextAbortSignal],
  );

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              NOC Operational System Events
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              REAL-TIME EVENT STREAM
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Telecom events: SMPP bind/unbind, supplier heartbeat timeouts, automated route switching, and balance rate-limiting
          </p>
        </div>

        <Button
          onClick={() => fetchEvents(true)}
          variant="outline"
          size="sm"
          disabled={loading || refreshing}
          className="h-8 gap-1.5 text-xs text-slate-600 font-mono"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-blue-600" : ""}`} />
          Refresh
        </Button>
      </div>

      <Card className="overflow-hidden border border-slate-200 shadow-xs">
        <DataTableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search events, actor, details..."
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAll}
        >
          <Select value={filters.category || "ALL"} onValueChange={(v) => setFilter("category", v)}>
            <SelectTrigger className="h-9 w-[150px] text-xs">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Categories</SelectItem>
              <SelectItem value="SMPP">SMPP</SelectItem>
              <SelectItem value="HTTP">HTTP</SelectItem>
              <SelectItem value="Routing">Routing</SelectItem>
              <SelectItem value="Supplier">Supplier</SelectItem>
              <SelectItem value="Security">Security</SelectItem>
              <SelectItem value="Billing">Billing</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.severity || "ALL"} onValueChange={(v) => setFilter("severity", v)}>
            <SelectTrigger className="h-9 w-[140px] text-xs">
              <SelectValue placeholder="All Severities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Severities</SelectItem>
              <SelectItem value="Info">Info</SelectItem>
              <SelectItem value="Warning">Warning</SelectItem>
              <SelectItem value="Error">Error</SelectItem>
              <SelectItem value="Critical">Critical</SelectItem>
            </SelectContent>
          </Select>
        </DataTableToolbar>

        {loading ? (
          <DataTableLoading rows={6} />
        ) : events.length === 0 ? (
          <DataTableEmptyState
            title="No System Events Recorded"
            description={
              hasActiveFilters
                ? "No system events match your selected search or filter criteria."
                : "System and operational events will stream here automatically."
            }
          />
        ) : (
          <>
            <div className="p-4 space-y-3 font-mono text-xs">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className={`bg-white border rounded-lg p-4 shadow-xs space-y-1.5 transition-colors ${
                    evt.severity === "Warning"
                      ? "border-l-4 border-l-amber-500"
                      : evt.severity === "Error" || evt.severity === "Critical"
                      ? "border-l-4 border-l-rose-500"
                      : "border-l-4 border-l-blue-600"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          evt.severity === "Warning"
                            ? "bg-amber-100 text-amber-800"
                            : evt.severity === "Error" || evt.severity === "Critical"
                            ? "bg-rose-100 text-rose-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {evt.category}
                      </span>
                      <strong className="text-slate-900 font-sans text-xs">{evt.title}</strong>
                      {evt.actor && (
                        <span className="text-[10px] text-slate-400 font-normal">by {evt.actor}</span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 whitespace-nowrap">
                      {formatDateTime(evt.timestamp)}
                    </span>
                  </div>
                  <p className="text-slate-600 text-xs font-sans leading-relaxed">{evt.description}</p>
                </div>
              ))}
            </div>
            <DataTablePagination
              pagination={pagination}
              onPageChange={setPage}
              onLimitChange={setLimit}
            />
          </>
        )}
      </Card>
    </div>
  );
}
