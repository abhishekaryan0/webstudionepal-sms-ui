"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { monitoringApi, SupplierRequestLogRecord } from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTableQueryState, PaginationMeta } from "@/hooks/use-table-query-state";
import { DataTableToolbar, DataTablePagination, SortableHeader, DataTableLoading, DataTableEmptyState } from "@/components/data-table";

export default function SupplierRequestLogsPage() {
  const [logs, setLogs] = useState<SupplierRequestLogRecord[]>([]);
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
    sortBy,
    sortOrder,
    filters,
    queryParams,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch,
    setFilter,
    toggleSort,
    clearAll,
    nextAbortSignal,
  } = useTableQueryState({
    defaultLimit: 25,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
    filterKeys: ["status"],
  });

  const fetchLogs = useCallback(
    async (isSilent = false) => {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      try {
        const signal = nextAbortSignal();
        const res = await monitoringApi.getSupplierRequestLogs(queryParams, undefined, signal);
        if (res.success && Array.isArray(res.data)) {
          setLogs(res.data);
          if (res.pagination) setPagination(res.pagination);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.error("Failed to load supplier request logs:", err);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [queryParams, nextAbortSignal],
  );

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Upstream Carrier Request & Dispatch Logs
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              EGRESS AUDIT
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Auditing HTTP and SMPP dispatches sent from WebstudioSMS to upstream SMS providers
          </p>
        </div>

        <Button
          onClick={() => fetchLogs(true)}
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
          searchPlaceholder="Search carrier, message ID, error..."
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAll}
        >
          <Select value={filters.status || "ALL"} onValueChange={(v) => setFilter("status", v)}>
            <SelectTrigger className="h-9 w-[140px] text-xs">
              <SelectValue placeholder="All Results" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Results</SelectItem>
              <SelectItem value="SUCCESS">Success</SelectItem>
              <SelectItem value="FAILED">Failed</SelectItem>
              <SelectItem value="TIMEOUT">Timeout</SelectItem>
            </SelectContent>
          </Select>
        </DataTableToolbar>

        {loading ? (
          <DataTableLoading rows={8} />
        ) : logs.length === 0 ? (
          <DataTableEmptyState
            title="No Upstream Carrier Dispatches Found"
            description={
              hasActiveFilters
                ? "No carrier requests match your search or status filter."
                : "Outbound messages routed and dispatched to upstream SMS providers will appear here."
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="w-full text-xs text-left font-mono text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Timestamp" column="createdAt" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3 font-sans">Supplier Carrier</TableHead>
                    <TableHead className="py-2.5 px-3">Method & Target Endpoint</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Status Code" column="statusCode" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Latency" column="latencyMs" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Result" column="status" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <TableRow key={log.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                        {formatDateTime(log.timestamp)}
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                        <Link href={`/suppliers/${log.supplierId}`} className="text-blue-600 hover:underline">
                          {log.supplierName}
                        </Link>
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-bold text-slate-800 truncate max-w-[340px]">
                        {log.method} {log.endpoint}
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-bold">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            log.statusCode >= 200 && log.statusCode < 300
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {log.statusCode}
                        </span>
                      </TableCell>
                      <TableCell className="py-2.5 px-3 text-slate-700">{log.latencyMs} ms</TableCell>
                      <TableCell className="py-2.5 px-3">
                        <StatusBadge status={log.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
