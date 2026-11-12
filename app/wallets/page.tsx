"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Wallet,
  Plus,
  Minus,
  Sliders,
  History,
  Search,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Modal } from "@/components/ui/modal";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { CustomerWallet } from "@/types";

export default function WalletsPage() {
  const { wallets, adjustWalletBalance, customers } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedWallet, setSelectedWallet] = useState<CustomerWallet | null>(null);
  const [actionType, setActionType] = useState<"Credit Deposit" | "Traffic Deduction" | "Credit Limit Adjustment">("Credit Deposit");
  const [amount, setAmount] = useState<number>(1000);
  const [description, setDescription] = useState("Wholesale prepayment top-up");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const filteredWallets = wallets.filter((w) =>
    w.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.customerId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBalance = wallets.reduce((acc, w) => acc + w.balance, 0);
  const totalCreditLimit = wallets.reduce((acc, w) => acc + w.creditLimit, 0);
  const totalCreditUsed = wallets.reduce((acc, w) => acc + w.creditUsed, 0);

  const handleOpenAction = (wallet: CustomerWallet, type: typeof actionType) => {
    setSelectedWallet(wallet);
    setActionType(type);
    setAmount(type === "Credit Limit Adjustment" ? wallet.creditLimit : 1000);
    setDescription(
      type === "Credit Deposit"
        ? "Wire transfer deposit top-up"
        : type === "Traffic Deduction"
        ? "Settlement reconciliation deduction"
        : "Credit limit expansion approval"
    );
    setIsModalOpen(true);
  };

  const handleConfirmAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWallet) return;

    adjustWalletBalance(selectedWallet.customerId, Number(amount), actionType, description);
    toast.success(`${actionType} of ${formatCurrency(amount)} processed for ${selectedWallet.customerName}`);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Customer Wallet & Wholesale Credit Console
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              BILLING ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage prepaid customer account balances, credit ceilings, exposures, and ledger top-ups
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Total Customer Balance"
          value={formatCurrency(totalBalance)}
          subtitle="Prepaid Ingress Reserve"
          icon={Wallet}
          highlightColor="emerald"
        />
        <StatCard
          title="Total Credit Approved"
          value={formatCurrency(totalCreditLimit)}
          subtitle="Post-paid Credit Ceilings"
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="Total Credit Utilized"
          value={formatCurrency(totalCreditUsed)}
          subtitle="Current Outstanding Margin"
          icon={AlertTriangle}
          highlightColor="amber"
        />
      </div>

      {/* Wallets Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between">
          <div className="relative w-72 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search customer wallet..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs font-mono focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-sans">Customer Gateway</th>
                <th className="py-2.5 px-3">Available Balance</th>
                <th className="py-2.5 px-3">Credit Limit</th>
                <th className="py-2.5 px-3">Credit Utilized</th>
                <th className="py-2.5 px-3">Currency</th>
                <th className="py-2.5 px-3">Last Transaction</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Financial Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredWallets.map((w) => (
                <tr key={w.customerId} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/customers/${w.customerId}`}
                      className="font-bold text-blue-600 hover:underline block"
                    >
                      {w.customerName}
                    </Link>
                    <span className="text-[10px] text-slate-400 font-mono">{w.customerId}</span>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900 text-xs">
                    {formatCurrency(w.balance, w.currency)}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-700">
                    {formatCurrency(w.creditLimit, w.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {formatCurrency(w.creditUsed, w.currency)}
                  </td>
                  <td className="py-2.5 px-3 font-bold">{w.currency}</td>
                  <td className="py-2.5 px-3 text-slate-500">
                    {formatDateTime(w.lastTransaction)}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={w.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenAction(w, "Credit Deposit")}
                        className="px-2 py-1 text-[10px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded border border-emerald-200"
                        title="Add Credit"
                      >
                        + Credit
                      </button>
                      <button
                        onClick={() => handleOpenAction(w, "Traffic Deduction")}
                        className="px-2 py-1 text-[10px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded border border-rose-200"
                        title="Deduct Credit"
                      >
                        - Deduct
                      </button>
                      <button
                        onClick={() => handleOpenAction(w, "Credit Limit Adjustment")}
                        className="px-2 py-1 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded"
                        title="Modify Limit"
                      >
                        Set Limit
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Confirmation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`${actionType} - ${selectedWallet?.customerName}`}
        subtitle="Modifications update balance immediately and record a permanent entry in the transaction audit ledger"
        maxWidth="md"
      >
        <form onSubmit={handleConfirmAction} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">
              {actionType === "Credit Limit Adjustment" ? "New Credit Limit ($ USD)" : "Amount ($ USD)"} *
            </label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full p-2 border border-slate-200 rounded-md font-mono text-sm focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Administrative Note / Reference *</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500"
              required
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 shadow-sm"
            >
              Execute Adjustment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
