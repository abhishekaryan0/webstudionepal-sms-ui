"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  History,
  Search,
  Download,
  RefreshCw,
  Loader2,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  CreditCard,
  FileSpreadsheet,
  AlertCircle,
  Filter,
} from "lucide-react";
import {
  customersApi,
  type WalletTransactionRecord,
  ApiClientError,
} from "@/lib/api-client";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<WalletTransactionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [stats, setStats] = useState({
    totalDeposits: 0,
    totalRefunds: 0,
    totalCharges: 0,
    totalCount: 0,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 1,
  });

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      const res = await customersApi.listAllTransactions({
        page: pagination.page,
        limit: pagination.limit,
        type: typeFilter === "ALL" ? undefined : typeFilter,
        search: searchTerm.trim() || undefined,
      });

      if (res.data) {
        setTransactions(res.data.items || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load transactions";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [pagination.page, pagination.limit, typeFilter, searchTerm]);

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
        {/* Filter Bar */}
        <div className="p-3 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative w-full sm:w-72 font-mono">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search by TxID, customer, ref..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 font-mono text-xs bg-white"
              />
            </div>

            {/* Type Filter Select */}
            <div className="flex items-center gap-1">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                aria-label="Filter by transaction type"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="text-xs font-mono bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="ALL">All Types</option>
                <option value="DEPOSIT">Deposits</option>
                <option value="SMS_DEDUCTION">Traffic Charges</option>
                <option value="REFUND">Refunds</option>
                <option value="CREDIT_ADJUSTMENT">Adjustments</option>
              </select>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-400">
            Showing {transactions.length} of {pagination.total} records
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 font-sans">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            Loading audited transactions, please wait...
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-sans space-y-3">
            <History className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
            <div className="text-sm font-semibold text-slate-700">No transactions recorded</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Transactions are recorded automatically when customer wallets receive prepayment deposits or dispatch SMS traffic through the gateway.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Transaction ID</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                  <TableHead className="py-2.5 px-3">Type</TableHead>
                  <TableHead className="py-2.5 px-3">Amount</TableHead>
                  <TableHead className="py-2.5 px-3">Balance Before &rarr; After</TableHead>
                  <TableHead className="py-2.5 px-3">Reference & Memo</TableHead>
                  <TableHead className="py-2.5 px-3">Timestamp</TableHead>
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
        )}
      </Card>
    </div>
  );
}
