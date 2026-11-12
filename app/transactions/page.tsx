"use client";

import React, { useState } from "react";
import Link from "next/link";
import { History, Search, Download } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function TransactionsPage() {
  const { transactions } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = transactions.filter(
    (t) =>
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Financial Transaction Ledger
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              AUDITED ENTRIES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Immutable financial history of wholesale prepayment deposits, traffic settlements, and balance adjustments
          </p>
        </div>

        <button
          onClick={() => toast.success("Exported Ledger to CSV")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Ledger CSV</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="p-3 border-b border-slate-200">
          <div className="relative w-72 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by TxID, customer, ref..."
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
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Balance After</th>
                <th className="py-2.5 px-3">Reference & Memo</th>
                <th className="py-2.5 px-3">Performed By</th>
                <th className="py-2.5 px-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-blue-600">{tx.id}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/customers/${tx.customerId}`} className="hover:underline">
                      {tx.customerName}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-slate-800">{tx.type}</span>
                  </td>
                  <td className={`py-2.5 px-3 font-bold text-xs ${tx.amount >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {tx.amount >= 0 ? `+${formatCurrency(tx.amount)}` : formatCurrency(tx.amount)}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{formatCurrency(tx.balanceAfter)}</td>
                  <td className="py-2.5 px-3 text-slate-600">
                    <span className="font-bold text-slate-800">{tx.reference}</span> - {tx.description}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{tx.performedBy}</td>
                  <td className="py-2.5 px-3 text-slate-400">{formatDateTime(tx.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
