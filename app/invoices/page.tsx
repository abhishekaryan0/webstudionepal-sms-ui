"use client";

import React from "react";
import Link from "next/link";
import { Receipt, Download, FileText } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatNumber, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function InvoicesPage() {
  const { invoices } = useAppData();

  const handleDownload = (invNum: string) => {
    toast.success(`Generated PDF statement for ${invNum}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Wholesale Statements & Customer Invoices
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              BILLING CYCLES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Periodic settlement statements, CDR volume summaries, and remittance tracking
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Invoice #</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Billing Cycle Period</th>
                <th className="py-2.5 px-3">SMS Volume</th>
                <th className="py-2.5 px-3">Billed Amount</th>
                <th className="py-2.5 px-3">Due Date</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-blue-600">{inv.invoiceNumber}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/customers/${inv.customerId}`} className="hover:underline">
                      {inv.customerName}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{inv.period}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{formatNumber(inv.smsVolume)}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900 text-xs">
                    {formatCurrency(inv.amount)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{formatDateTime(inv.dueDate)}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={inv.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <button
                      onClick={() => handleDownload(inv.invoiceNumber)}
                      className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                    >
                      PDF &rarr;
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
