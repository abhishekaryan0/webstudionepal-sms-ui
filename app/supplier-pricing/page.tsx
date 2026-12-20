"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FileSpreadsheet,
  Search,
  RefreshCw,
  Server,
  DollarSign,
  TrendingDown,
  Globe,
  Loader2,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";
import {
  suppliersApi,
  type SupplierRateRecord,
  ApiClientError,
} from "@/lib/api-client";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { useTableQueryState, PaginationMeta } from "@/hooks/use-table-query-state";
import { DataTableToolbar, DataTablePagination, SortableHeader, DataTableLoading, DataTableEmptyState } from "@/components/data-table";

export default function SupplierPricingPage() {
  const [rates, setRates] = useState<SupplierRateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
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
    defaultSortBy: "updatedAt",
    defaultSortOrder: "desc",
  });

  const fetchRates = useCallback(async () => {
    try {
      setLoading(true);
      const signal = nextAbortSignal();
      const res = await suppliersApi.listAllRates(queryParams, signal);
      if (res.data) {
        setRates(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        const msg = err instanceof ApiClientError ? err.message : "Failed to load supplier purchase pricing";
        console.error(err);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [queryParams, nextAbortSignal]);

  useEffect(() => {
    fetchRates();
  }, [fetchRates]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchRates();
  };

  const filtered = rates;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Supplier Purchase Cost Decks
            </h1>
            <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded uppercase">
              UPSTREAM BUY RATES
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {rates.length} {rates.length === 1 ? "Route Rate" : "Route Rates"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Purchase costs and transit rates agreed with upstream Nepal provider and international transit carriers
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className="h-8 text-xs font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-mono">
            <Link href="/suppliers">
              Supplier Directory
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Upstream Buy Routes"
          value={rates.length}
          subtitle="Carriers with active cost decks"
          icon={Server}
          highlightColor="amber"
        />
        <StatCard
          title="Bangladesh BulkSMSBD Cost"
          value="0.3500 BDT"
          subtitle="Direct local gateway buy cost (880)"
          icon={TrendingDown}
          highlightColor="emerald"
        />
        <StatCard
          title="Active Transit Carriers"
          value={new Set(rates.map((r) => r.supplierId)).size}
          subtitle="Connected upstream suppliers"
          icon={Globe}
          highlightColor="blue"
        />
      </div>

      {/* Table Card */}
      <Card className="overflow-hidden">
        <DataTableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by supplier, country, operator, or prefix..."
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAll}
        />

        {loading ? (
          <DataTableLoading rows={6} />
        ) : filtered.length === 0 ? (
          <DataTableEmptyState
            title="No supplier cost decks found"
            description="Configure upstream carrier routes and rates in Supplier Management."
            action={
              <Button asChild variant="dark" size="sm">
                <Link href="/suppliers">
                  Open Supplier Management
                </Link>
              </Button>
            }
          />
        ) : (
          <>
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3 font-sans">Supplier Carrier</TableHead>
                  <TableHead className="py-2.5 px-3">
                    <SortableHeader label="Destination Country" column="country" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                  </TableHead>
                  <TableHead className="py-2.5 px-3">Route / Operator</TableHead>
                  <TableHead className="py-2.5 px-3">
                    <SortableHeader label="Dial Prefix" column="prefix" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                  </TableHead>
                  <TableHead className="py-2.5 px-3">
                    <SortableHeader label="Purchase Cost / SMS" column="rate" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                  </TableHead>
                  <TableHead className="py-2.5 px-3">
                    <SortableHeader label="Currency" column="currency" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                  </TableHead>
                  <TableHead className="py-2.5 px-3">Traffic Category</TableHead>
                  <TableHead className="py-2.5 px-3">
                    <SortableHeader label="Updated Date" column="updatedAt" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                  </TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filtered.map((prc) => (
                  <TableRow key={prc.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Supplier */}
                    <TableCell className="py-3 px-3 font-sans">
                      <Link
                        href={`/suppliers/${prc.supplierId}`}
                        className="font-bold text-blue-600 hover:underline flex items-center gap-1"
                      >
                        {prc.supplierName}
                        <ArrowUpRight className="w-3 h-3 text-slate-400" />
                      </Link>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {prc.supplierCode}
                      </span>
                    </TableCell>

                    {/* Country */}
                    <TableCell className="py-3 px-3 font-bold text-slate-900">
                      {prc.country}
                    </TableCell>

                    {/* Operator */}
                    <TableCell className="py-3 px-3 text-slate-700">
                      {prc.operator}
                    </TableCell>

                    {/* Prefix */}
                    <TableCell className="py-3 px-3">
                      <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-mono font-bold border border-slate-200">
                        +{prc.prefix}
                      </span>
                    </TableCell>

                    {/* Cost */}
                    <TableCell className="py-3 px-3 font-bold text-emerald-700 text-xs">
                      {prc.costPerSms.toFixed(4)}
                    </TableCell>

                    {/* Currency */}
                    <TableCell className="py-3 px-3 font-bold text-slate-700">
                      {prc.currency}
                    </TableCell>

                    {/* Traffic Type */}
                    <TableCell className="py-3 px-3">
                      <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px]">
                        {prc.trafficType}
                      </span>
                    </TableCell>

                    {/* Updated Date */}
                    <TableCell className="py-3 px-3 text-slate-400">
                      {new Date(prc.updatedAt || prc.effectiveFrom).toLocaleDateString()}
                    </TableCell>

                    {/* Action */}
                    <TableCell className="py-3 px-3 text-right font-sans">
                      <Button asChild variant="outline" size="xs" className="h-7 text-[10px]">
                        <Link href={`/suppliers/${prc.supplierId}`}>
                          View Supplier
                        </Link>
                      </Button>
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
