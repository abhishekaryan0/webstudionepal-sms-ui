"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Wallet,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  RotateCw,
  RefreshCw,
  Coins,
  ShieldCheck,
} from "lucide-react";
import { suppliersApi, type SupplierRecord } from "@/lib/api-client";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function SupplierBalancePage() {
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [syncingAll, setSyncingAll] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await suppliersApi.list({ limit: 100 });
      if (res.data?.items) {
        setSuppliers(res.data.items);
      } else {
        setSuppliers([]);
      }
    } catch (err: any) {
      console.error("Failed to fetch supplier balances:", err);
      setError(err?.message || "Failed to load supplier balance records");
      toast.error("Failed to load supplier balances from backend");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  // Sync a single supplier's live upstream balance
  const handleSyncBalance = async (id: string, name: string) => {
    setSyncingId(id);
    try {
      const res = await suppliersApi.getBalance(id);
      const data = res.data;
      if (data && typeof data.balance === "number") {
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === id
              ? {
                  ...s,
                  balance: data.balance,
                  giftBalance: data.giftBalance ?? s.giftBalance,
                }
              : s
          )
        );
        toast.success(`Live balance updated for ${name}`, {
          description: `Current balance: ${formatCurrency(data.balance, data.currency || "USD")}`,
        });
      } else {
        toast.info(`Balance verified for ${name}`);
      }
    } catch (err: any) {
      toast.error(`Failed to sync balance for ${name}`, {
        description: err?.message || "Upstream query error",
      });
    } finally {
      setSyncingId(null);
    }
  };

  // Sync all suppliers in sequence
  const handleSyncAll = async () => {
    if (suppliers.length === 0) return;
    setSyncingAll(true);
    toast.info("Querying live balances across all upstream suppliers...");

    for (const sup of suppliers) {
      try {
        const res = await suppliersApi.getBalance(sup.id);
        const data = res.data;
        if (data && typeof data.balance === "number") {
          setSuppliers((prev) =>
            prev.map((s) =>
              s.id === sup.id
                ? {
                    ...s,
                    balance: data.balance,
                    giftBalance: data.giftBalance ?? s.giftBalance,
                  }
                : s
            )
          );
        }
      } catch {
        // Continue with others
      }
    }

    setSyncingAll(false);
    toast.success("Completed live balance synchronization.");
  };

  // Calculate dynamic stats
  const totalBalance = suppliers.reduce((acc, s) => acc + (s.balance || 0), 0);
  const primarySupplier = suppliers.length > 0
    ? [...suppliers].sort((a, b) => (b.balance || 0) - (a.balance || 0))[0]
    : null;
  const lowBalanceThreshold = 100.0;
  const lowBalanceCount = suppliers.filter(
    (s) => (s.balance || 0) <= ((s as any).lowBalanceThreshold || lowBalanceThreshold)
  ).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Upstream Supplier Balances & Deposits
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Real-time balance monitoring, deposit tracking, and upstream carrier credit lines
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleSyncAll}
            disabled={syncingAll || loading || suppliers.length === 0}
            variant="outline"
            size="sm"
            className="text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${syncingAll ? "animate-spin" : ""}`} />
            Sync All Upstream
          </Button>
          <Button
            onClick={fetchSuppliers}
            disabled={loading}
            variant="dark"
            size="sm"
            className="text-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Total Upstream Deposits"
          value={formatCurrency(totalBalance, primarySupplier?.defaultCurrency || "USD")}
          subtitle={`${suppliers.length} active supplier credit lines`}
          icon={DollarSign}
          highlightColor="emerald"
        />
        <StatCard
          title="Top Carrier Reserve"
          value={
            primarySupplier
              ? formatCurrency(primarySupplier.balance, primarySupplier.defaultCurrency || "USD")
              : "$0.00"
          }
          subtitle={primarySupplier ? `${primarySupplier.name} (${primarySupplier.code})` : "No Carriers"}
          icon={Wallet}
          highlightColor="blue"
        />
        <StatCard
          title="Low Balance Monitors"
          value={`${lowBalanceCount} Alert${lowBalanceCount === 1 ? "" : "s"}`}
          subtitle={`Threshold: < ${formatCurrency(lowBalanceThreshold)}`}
          icon={AlertTriangle}
          highlightColor={lowBalanceCount > 0 ? "amber" : "emerald"}
        />
      </div>

      {/* Error state */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <Button onClick={fetchSuppliers} variant="outline" size="xs">
            Retry
          </Button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && suppliers.length === 0 && (
        <Card className="p-6 space-y-3">
          <div className="h-4 bg-slate-200 rounded w-1/4 animate-pulse mb-4" />
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-slate-100 rounded animate-pulse" />
          ))}
        </Card>
      )}

      {/* Empty State */}
      {!loading && suppliers.length === 0 && !error && (
        <Card className="p-12 text-center space-y-3">
          <Wallet className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800">No Supplier Balances Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No supplier accounts are currently configured in the database.
          </p>
          <div className="pt-2">
            <Link href="/suppliers">
              <Button variant="dark" size="sm" className="text-xs">
                Configure Supplier
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Balances Table */}
      {suppliers.length > 0 && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3 font-sans">Supplier Carrier</TableHead>
                  <TableHead className="py-2.5 px-3">Protocol</TableHead>
                  <TableHead className="py-2.5 px-3">Available Balance</TableHead>
                  <TableHead className="py-2.5 px-3">Gift Balance</TableHead>
                  <TableHead className="py-2.5 px-3">Cost / SMS</TableHead>
                  <TableHead className="py-2.5 px-3">Est. Remaining Messages</TableHead>
                  <TableHead className="py-2.5 px-3">Balance Health</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {suppliers.map((sup) => {
                  const currency = sup.defaultCurrency || sup.currency || "USD";
                  const costPerSms = sup.costPerSms || (sup.protocol === "HTTP" ? 0.0095 : 0.005);
                  const estMsgs = costPerSms > 0 ? Math.round(sup.balance / costPerSms) : 0;
                  const threshold = (sup as any).lowBalanceThreshold || 50;
                  const isAdequate = sup.balance > threshold;
                  const isSyncing = syncingId === sup.id || syncingAll;

                  return (
                    <TableRow key={sup.id} className="hover:bg-slate-50">
                      <TableCell className="py-2.5 px-3 font-sans">
                        <Link
                          href={`/suppliers/${sup.id}`}
                          className="font-bold text-blue-600 hover:underline block"
                        >
                          {sup.name}
                        </Link>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {sup.code} &bull; {sup.country}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                          {sup.protocol}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-900 text-xs">
                        {formatCurrency(sup.balance, currency)}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-600">
                        {sup.giftBalance && sup.giftBalance > 0
                          ? formatCurrency(sup.giftBalance, currency)
                          : "-"}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-700">
                        {formatCurrency(costPerSms, currency)}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-emerald-700 font-bold">
                        {formatNumber(estMsgs)} msgs
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isAdequate
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {isAdequate ? "Adequate" : "Low Balance"}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-right font-sans space-x-1">
                        <Button
                          onClick={() => handleSyncBalance(sup.id, sup.name)}
                          disabled={isSyncing}
                          variant="outline"
                          size="xs"
                          className="text-[10px] font-mono"
                          title="Query live balance directly from upstream carrier"
                        >
                          <RefreshCw
                            className={`w-3 h-3 mr-1 ${isSyncing ? "animate-spin" : ""}`}
                          />
                          Sync
                        </Button>
                        <Link
                          href={`/suppliers/${sup.id}`}
                          className="inline-block px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Ledger &rarr;
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
