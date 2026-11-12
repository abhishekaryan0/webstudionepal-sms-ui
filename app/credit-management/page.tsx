"use client";

import React from "react";
import Link from "next/link";
import { CreditCard, ShieldAlert, CheckCircle2, DollarSign } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency } from "@/lib/utils";

export default function CreditManagementPage() {
  const { wallets, customers } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Credit Risk & Exposure Management
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Wholesale customer credit limits, risk thresholds, and post-paid credit exposures
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Approved Limit</th>
                <th className="py-2.5 px-3">Current Balance</th>
                <th className="py-2.5 px-3">Exposure Utilized</th>
                <th className="py-2.5 px-3">Risk Assessment</th>
                <th className="py-2.5 px-3 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {wallets.map((w) => {
                const exposurePct = w.creditLimit > 0 ? (w.creditUsed / w.creditLimit) * 100 : 0;
                return (
                  <tr key={w.customerId} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-sans">
                      <Link href={`/customers/${w.customerId}`} className="font-bold text-blue-600 hover:underline">
                        {w.customerName}
                      </Link>
                      <span className="block text-[10px] text-slate-400 font-mono">{w.customerId}</span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{formatCurrency(w.creditLimit)}</td>
                    <td className="py-2.5 px-3 font-bold text-emerald-700">{formatCurrency(w.balance)}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full ${exposurePct > 80 ? "bg-rose-500" : exposurePct > 50 ? "bg-amber-500" : "bg-blue-600"}`}
                            style={{ width: `${Math.min(100, exposurePct)}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold">{exposurePct.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={w.status} />
                    </td>
                    <td className="py-2.5 px-3 text-right font-sans">
                      <Link
                        href={`/customers/${w.customerId}`}
                        className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800"
                      >
                        Adjust Credit &rarr;
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
