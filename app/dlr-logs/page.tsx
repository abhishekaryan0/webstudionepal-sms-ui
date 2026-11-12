"use client";

import React from "react";
import Link from "next/link";
import { History, Search, FileText } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";

export default function DlrLogsPage() {
  const { dlrRecords } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream DLR Ingress & Callback Dispatch Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Detailed raw delivery receipts received from Nepal and international SMS providers
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Received Time</th>
                <th className="py-2.5 px-3">Internal Msg ID</th>
                <th className="py-2.5 px-3">Supplier Msg ID</th>
                <th className="py-2.5 px-3">Destination</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Supplier String</th>
                <th className="py-2.5 px-3">Normalized Result</th>
                <th className="py-2.5 px-3">Customer Callback Method</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dlrRecords.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-slate-500">{formatDateTime(d.dlrReceivedTime)}</td>
                  <td className="py-2.5 px-3 font-bold text-blue-600">{d.internalMessageId}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{d.supplierMessageId}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{d.destination}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{d.customerName}</td>
                  <td className="py-2.5 px-3 text-slate-600">{d.supplierStatus}</td>
                  <td className="py-2.5 px-3"><StatusBadge status={d.normalizedStatus} /></td>
                  <td className="py-2.5 px-3 text-emerald-700 font-bold">{d.customerNotificationType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
