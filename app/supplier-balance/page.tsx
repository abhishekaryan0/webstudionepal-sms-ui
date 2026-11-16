"use client";

import React from "react";
import Link from "next/link";
import { Wallet, DollarSign, TrendingUp, AlertTriangle } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SupplierBalancePage() {
  const { suppliers } = useAppData();
  const totalBalance = suppliers.reduce((acc, s) => acc + s.balance, 0);

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream Supplier Balances & Deposits
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Monitor prepaid balances deposited with upstream Nepal provider and international carriers
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Total Upstream Balance"
          value={formatCurrency(totalBalance)}
          subtitle="Prepaid Carrier Deposits"
          icon={DollarSign}
          highlightColor="emerald"
        />
        <StatCard
          title="Nepal Provider Balance"
          value={formatCurrency(suppliers[0]?.balance || 18450)}
          subtitle="HTTP API Primary Node"
          icon={Wallet}
          highlightColor="blue"
        />
        <StatCard
          title="Low Balance Threshold"
          value="$1,000.00"
          subtitle="Auto-alert notification point"
          icon={AlertTriangle}
          highlightColor="amber"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Supplier Carrier</TableHead>
                <TableHead className="py-2.5 px-3">Protocol</TableHead>
                <TableHead className="py-2.5 px-3">Available Balance</TableHead>
                <TableHead className="py-2.5 px-3">Cost / SMS</TableHead>
                <TableHead className="py-2.5 px-3">Est. Remaining Messages</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {suppliers.map((sup) => {
                const estMsgs = Math.round(sup.balance / sup.costPerSms);
                return (
                  <TableRow key={sup.id} className="hover:bg-slate-50">
                    <TableCell className="py-2.5 px-3 font-sans">
                      <Link href={`/suppliers/${sup.id}`} className="font-bold text-blue-600 hover:underline">
                        {sup.name}
                      </Link>
                      <span className="block text-[10px] text-slate-400 font-mono">{sup.id}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">{sup.protocol}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900 text-xs">
                      {formatCurrency(sup.balance, sup.currency)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">${sup.costPerSms.toFixed(4)}</TableCell>
                    <TableCell className="py-2.5 px-3 text-emerald-700 font-bold">{formatNumber(estMsgs)} msgs</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          sup.balance > 2000 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {sup.balance > 2000 ? "Adequate" : "Low Balance"}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-sans">
                      <Link
                        href={`/suppliers/${sup.id}`}
                        className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800"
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
    </div>
  );
}
