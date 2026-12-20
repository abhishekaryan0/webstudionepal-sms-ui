"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  History,
  Download,
  RefreshCw,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  customersApi,
  type WalletTransactionRecord,
  ApiClientError,
} from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { useTableQueryState, PaginationMeta } from "@/hooks/use-table-query-state";
import { DataTableToolbar, DataTablePagination, SortableHeader, DataTableLoading, DataTableEmptyState } from "@/components/data-table";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<WalletTransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalDeposits: 0,
    totalRefunds: 0,
    totalCharges: 0,
    totalCount: 0,
  });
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
    filterKeys: ["type"],
  });

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const signal = nextAbortSignal();
      const res = await customersApi.listAllTransactions(queryParams as any, signal);

      if (res.data) {
        setTransactions(res.data.items || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
        const p: any = res.data.pagination;
        if (p) {
          const totalRecords = p.totalRecords ?? p.total ?? 0;
          const totalPages = p.totalPages ?? (Math.ceil(totalRecords / (p.limit || 25)) || 1);
          setPagination({
            page: p.page || 1,
            limit: p.limit || 25,
            totalRecords,
            totalPages,
            hasNextPage: p.hasNextPage ?? (p.page || 1) < totalPages,
            hasPreviousPage: p.hasPreviousPage ?? (p.page || 1) > 1,
          });
        }
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        const msg = err instanceof ApiClientError ? err.message : "Failed to load transactions";
        console.error(err);
        toast.error(msg);
      }
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [queryParams, nextAbortSignal]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchTransactions();
  };

  const handleExportCsv = () => {
    if (transactions.length === 0) {
      toast.error("No transactions to export");
      return;
    }

    const headers = [
      "Transaction ID",
      "Customer Code",
      "Customer Name",
      "Type",
      "Amount",
      "Currency",
      "Balance Before",
      "Balance After",
      "Reference ID",
      "Description",
      "Created At",
    ];

    const rows = transactions.map((t) => [
      `"${t.id}"`,
      `"${t.customerCode}"`,
      `"${(t.customerName || "").replace(/"/g, '""')}"`,
      `"${t.type}"`,
      t.amount,
      `"${t.currency}"`,
      t.balanceBefore,
      t.balanceAfter,
      `"${(t.referenceId || "").replace(/"/g, '""')}"`,
      `"${(t.description || "").replace(/"/g, '""')}"`,
      `"${t.createdAt}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `webstudiosms_ledger_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${transactions.length} ledger entries to CSV`);
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case "DEPOSIT":
        return (
          <span className="font-mono text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
            DEPOSIT
          </span>
        );
      case "SMS_DEDUCTION":
        return (
          <span className="font-mono text-[10px] font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded uppercase">
            TRAFFIC CHARGE
          </span>
        );
      case "REFUND":
        return (
          <span className="font-mono text-[10px] font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
            REFUND
          </span>
        );
      case "CREDIT_ADJUSTMENT":
        return (
          <span className="font-mono text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded uppercase">
            ADJUSTMENT
          </span>
        );
      default:
        return (
          <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-800 px-2 py-0.5 rounded uppercase">
            {type}
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Financial Transaction Ledger
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              POSTGRESQL AUDITED
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {stats.totalCount} {stats.totalCount === 1 ? "Entry" : "Entries"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Immutable financial history of wholesale prepayment deposits, traffic settlements, and balance adjustments
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={isRefreshing || loading}
            className="h-8 text-xs font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            onClick={handleExportCsv}
            variant="outline"
            size="sm"
            disabled={transactions.length === 0}
            className="h-8 text-xs font-mono"
          >
            <Download className="w-3.5 h-3.5 mr-1" />
            <span>Export CSV</span>
          </Button>

          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-mono">
            <Link href="/wallets">
              Manage Wallets
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Total Prepayment Deposits"
          value={formatCurrency(stats.totalDeposits)}
          subtitle="Customer Ingress Top-ups"
          icon={ArrowDownRight}
          highlightColor="emerald"
        />
        <StatCard
          title="Total Traffic Charges"
          value={formatCurrency(stats.totalCharges)}
          subtitle="Real-time SMS Billing"
          icon={ArrowUpRight}
          highlightColor="rose"
        />
        <StatCard
          title="Total Refunds"
          value={formatCurrency(stats.totalRefunds)}
          subtitle="Credited Reversals"
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="Audited Entries"
          value={stats.totalCount}
          subtitle="Immutable ledger count"
          icon={History}
          highlightColor="purple"
        />
      </div>

      {/* Main Ledger Card */}
      <Card className="overflow-hidden">
        <DataTableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by TxID, customer, ref..."
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAll}
        >
          <Select value={filters.type || "ALL"} onValueChange={(v) => setFilter("type", v)}>
            <SelectTrigger className="h-9 w-[160px] text-xs">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              <SelectItem value="DEPOSIT">Deposits</SelectItem>
              <SelectItem value="SMS_DEDUCTION">Traffic Charges</SelectItem>
              <SelectItem value="REFUND">Refunds</SelectItem>
              <SelectItem value="CREDIT_ADJUSTMENT">Adjustments</SelectItem>
            </SelectContent>
          </Select>
        </DataTableToolbar>

        {/* Table Content */}
        {loading ? (
          <DataTableLoading rows={8} />
        ) : transactions.length === 0 ? (
          <DataTableEmptyState
            title="No transactions recorded"
            description="Transactions are recorded automatically when customer wallets receive prepayment deposits or dispatch SMS traffic through the gateway."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="w-full text-xs text-left font-mono text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">Transaction ID</TableHead>
                    <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Type" column="type" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Amount" column="amount" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">Balance Before &rarr; After</TableHead>
                    <TableHead className="py-2.5 px-3">Reference & Memo</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Timestamp" column="createdAt" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                  </TableRow>
                </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const isPositive = tx.type === "DEPOSIT" || tx.type === "REFUND";
                  return (
                    <TableRow key={tx.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* ID */}
                      <TableCell className="py-2.5 px-3 font-bold text-blue-600 font-mono">
                        {tx.id.slice(0, 18)}...
                      </TableCell>

                      {/* Customer */}
                      <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                        <Link
                          href={`/customers/${tx.customerId}`}
                          className="hover:underline flex items-center gap-1 text-slate-900 font-bold"
                        >
                          {tx.customerName}
                          <span className="text-[10px] font-mono text-slate-400 font-normal">
                            ({tx.customerCode})
                          </span>
                        </Link>
                      </TableCell>

                      {/* Type Badge */}
                      <TableCell className="py-2.5 px-3">
                        {getTypeBadge(tx.type)}
                      </TableCell>

                      {/* Amount */}
                      <TableCell
                        className={`py-2.5 px-3 font-bold text-xs ${
                          isPositive ? "text-emerald-700" : "text-rose-700"
                        }`}
                      >
                        {isPositive
                          ? `+${formatCurrency(tx.amount)}`
                          : `-${formatCurrency(tx.amount)}`}
                      </TableCell>

                      {/* Balance Before -> After */}
                      <TableCell className="py-2.5 px-3 font-mono text-slate-600">
                        <span className="text-slate-400">{formatCurrency(tx.balanceBefore)}</span>
                        {" \u2192 "}
                        <span className="font-bold text-slate-900">
                          {formatCurrency(tx.balanceAfter)}
                        </span>
                      </TableCell>

                      {/* Reference & Memo */}
                      <TableCell className="py-2.5 px-3 text-slate-600 max-w-xs truncate">
                        {tx.referenceId && (
                          <span className="font-bold text-slate-800 mr-1.5 font-mono">
                            {tx.referenceId}
                          </span>
                        )}
                        <span className="text-slate-600">{tx.description}</span>
                      </TableCell>

                      {/* Timestamp */}
                      <TableCell className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                        {formatDateTime(tx.createdAt)}
                      </TableCell>
                    </TableRow>
                  );
                })}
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
