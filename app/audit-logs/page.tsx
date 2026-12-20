"use client";

import React, { useState, useEffect, useCallback } from "react";
import { History, RefreshCw } from "lucide-react";
import { monitoringApi, AuditLogRecord } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useTableQueryState, PaginationMeta } from "@/hooks/use-table-query-state";
import { DataTableToolbar, DataTablePagination, SortableHeader, DataTableLoading, DataTableEmptyState } from "@/components/data-table";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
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
    queryParams,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch,
    toggleSort,
    clearAll,
    nextAbortSignal,
  } = useTableQueryState({
    defaultLimit: 25,
    defaultSortBy: "createdAt",
    defaultSortOrder: "desc",
  });

  const fetchLogs = useCallback(
    async (isSilent = false) => {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      try {
        const signal = nextAbortSignal();
        const res = await monitoringApi.getAuditLogs(queryParams, undefined, signal);
        if (res.success && Array.isArray(res.data)) {
          setLogs(res.data);
          if (res.pagination) setPagination(res.pagination);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") {
          console.error("Failed to load audit logs:", err);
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
              Super Admin Audit & Change Log
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              IMMUTABLE AUDIT TRAIL
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Permanent administrative trail: Customer provisioning, route modification, wallet top-ups, and security alterations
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
          searchPlaceholder="Search audit trail, user, action, IP..."
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAll}
        />

        {loading ? (
          <DataTableLoading rows={8} />
        ) : logs.length === 0 ? (
          <DataTableEmptyState
            title="No Administrative Audit Records Found"
            description={
              hasActiveFilters
                ? "No audit records match your search criteria."
                : "Administrative actions performed in the Super Admin console will be logged here."
            }
            action={
              !hasActiveFilters ? (
                <History className="w-6 h-6 text-slate-300" />
              ) : undefined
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
                    <TableHead className="py-2.5 px-3 font-sans">Admin User</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Action Type" column="action" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">Target Resource</TableHead>
                    <TableHead className="py-2.5 px-3 font-sans">Details</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Admin IP" column="ipAddress" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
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
                        {log.adminUser}
                      </TableCell>
                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200 text-[10px]">
                          {log.action}
                        </span>
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                        {log.resourceType}: {log.resourceId}
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-sans text-slate-600 truncate max-w-[320px]" title={log.details}>
                        {log.details}
                      </TableCell>
                      <TableCell className="py-2.5 px-3 text-slate-500">{log.ipAddress}</TableCell>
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
