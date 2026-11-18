"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  CreditCard,
  ShieldAlert,
  CheckCircle2,
  DollarSign,
  Search,
  RefreshCw,
  Sliders,
  Loader2,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import {
  customersApi,
  type CustomerWalletRecord,
  ApiClientError,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Modal } from "@/components/ui/modal";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function CreditManagementPage() {
  const [wallets, setWallets] = useState<CustomerWalletRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [stats, setStats] = useState({
    totalBalance: 0,
    totalCreditLimit: 0,
    totalWallets: 0,
  });

  // Modal State for adjusting Credit Limit
  const [selectedWallet, setSelectedWallet] = useState<CustomerWalletRecord | null>(null);
  const [newCreditLimit, setNewCreditLimit] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchWallets = useCallback(async () => {
    try {
      setLoading(true);
      const res = await customersApi.listAllWallets();
      if (res.data) {
        setWallets(res.data.items || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load credit management";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchWallets();
  }, [fetchWallets]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchWallets();
  };

  const handleOpenCreditModal = (wallet: CustomerWalletRecord) => {
    setSelectedWallet(wallet);
    setNewCreditLimit(wallet.creditLimit || 0);
    setIsModalOpen(true);
  };

  const handleSaveCreditLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWallet) return;
    if (newCreditLimit < 0) {
      toast.error("Credit limit cannot be negative");
      return;
    }

    try {
      setIsSubmitting(true);
      await customersApi.update(selectedWallet.customerId, {
        creditLimit: Number(newCreditLimit),
      });

      toast.success(`Credit limit for ${selectedWallet.customerName} updated to ${formatCurrency(newCreditLimit)}!`);
      setIsModalOpen(false);
      fetchWallets();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to update credit limit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredWallets = wallets.filter(
    (w) =>
      w.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      w.customerCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (w.companyName && w.companyName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Credit Risk & Exposure Management
            </h1>
            <span className="text-[10px] font-mono font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded uppercase">
              RISK CONTROL
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {wallets.length} Monitored {wallets.length === 1 ? "Account" : "Accounts"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Wholesale customer credit limits, risk exposure thresholds, and post-paid credit risk controls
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
            <Link href="/wallets">
              Wallet Console
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Total Approved Credit"
          value={formatCurrency(stats.totalCreditLimit)}
          subtitle="Post-paid Exposure Limit"
          icon={CreditCard}
          highlightColor="blue"
        />
        <StatCard
          title="Prepaid Liquidity"
          value={formatCurrency(stats.totalBalance)}
          subtitle="Ingress Wallet Reserves"
          icon={DollarSign}
          highlightColor="emerald"
        />
        <StatCard
          title="Total Purchasing Capacity"
          value={formatCurrency(stats.totalBalance + stats.totalCreditLimit)}
          subtitle="Combined Available Balance"
          icon={TrendingUp}
          highlightColor="amber"
        />
        <StatCard
          title="Monitored Gateways"
          value={stats.totalWallets}
          subtitle="Real-time exposure tracking"
          icon={ShieldAlert}
          highlightColor="purple"
        />
      </div>

      {/* Exposure Table */}
      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="relative w-80 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Filter customer by name, code, company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono text-xs bg-white"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            {filteredWallets.length} Accounts
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 font-sans">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            Loading credit risk exposures, please wait...
          </div>
        ) : filteredWallets.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-sans space-y-3">
            <ShieldAlert className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
            <div className="text-sm font-semibold text-slate-700">No customer accounts found</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Customer accounts automatically appear here when provisioned.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3 font-sans">Customer Gateway</TableHead>
                  <TableHead className="py-2.5 px-3">Approved Limit</TableHead>
                  <TableHead className="py-2.5 px-3">Prepaid Balance</TableHead>
                  <TableHead className="py-2.5 px-3">Available Liquidity</TableHead>
                  <TableHead className="py-2.5 px-3">Credit Exposure</TableHead>
                  <TableHead className="py-2.5 px-3">Account Status</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Risk Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredWallets.map((w) => {
                  const exposurePct =
                    w.creditLimit > 0
                      ? Math.max(0, Math.min(100, ((w.creditLimit - w.availableBalance) / w.creditLimit) * 100))
                      : 0;

                  return (
                    <TableRow key={w.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Customer */}
                      <TableCell className="py-3 px-3 font-sans">
                        <Link
                          href={`/customers/${w.customerId}`}
                          className="font-bold text-blue-600 hover:underline flex items-center gap-1"
                        >
                          {w.customerName}
                          <ArrowUpRight className="w-3 h-3 text-slate-400" />
                        </Link>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {w.customerCode}
                          {w.companyName && w.companyName !== w.customerName ? ` • ${w.companyName}` : ""}
                        </span>
                      </TableCell>

                      {/* Approved Limit */}
                      <TableCell className="py-3 px-3 font-bold text-slate-900">
                        {w.creditLimit > 0 ? (
                          <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                            {formatCurrency(w.creditLimit)}
                          </span>
                        ) : (
                          <span className="text-slate-400">$0.00</span>
                        )}
                      </TableCell>

                      {/* Current Balance */}
                      <TableCell className="py-3 px-3 font-bold text-emerald-700">
                        {formatCurrency(w.balance)}
                      </TableCell>

                      {/* Available Liquidity */}
                      <TableCell className="py-3 px-3 font-bold text-slate-800">
                        {formatCurrency(w.availableBalance)}
                      </TableCell>

                      {/* Exposure Utilized */}
                      <TableCell className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full ${
                                exposurePct > 80
                                  ? "bg-rose-500"
                                  : exposurePct > 50
                                  ? "bg-amber-500"
                                  : "bg-blue-600"
                              }`}
                              style={{ width: `${exposurePct}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-bold text-slate-700 font-mono">
                            {w.creditLimit > 0 ? `${exposurePct.toFixed(1)}%` : "N/A (Prepaid)"}
                          </span>
                        </div>
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3 px-3">
                        <StatusBadge status={w.accountStatus} />
                      </TableCell>

                      {/* Action */}
                      <TableCell className="py-3 px-3 text-right font-sans">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleOpenCreditModal(w)}
                          className="h-7 text-[10px] font-mono"
                        >
                          <Sliders className="w-3 h-3 mr-1 text-slate-600" />
                          Set Limit
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Set Credit Limit Modal */}
      {selectedWallet && (
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={`Credit Exposure Limit: ${selectedWallet.customerName}`}
          subtitle={`Customer Code: ${selectedWallet.customerCode}`}
          maxWidth="md"
        >
          <form onSubmit={handleSaveCreditLimit} className="space-y-4 text-xs font-sans">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Approved Credit Limit ({selectedWallet.currency}) *
              </label>
              <Input
                type="number"
                step="1"
                min="0"
                value={newCreditLimit}
                onChange={(e) => setNewCreditLimit(parseFloat(e.target.value) || 0)}
                className="w-full text-xs font-mono font-bold text-blue-700"
                required
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Set to 0 for strict prepaid mode. Values greater than 0 allow the customer to continue sending SMS up to this overdraft limit.
              </span>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <Button type="button" onClick={() => setIsModalOpen(false)} variant="outline" size="sm">
                Cancel
              </Button>
              <Button type="submit" variant="dark" size="sm" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" /> : null}
                Update Credit Limit
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
