"use client";

import React from "react";
import Link from "next/link";
import { Globe, Search } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";

export default function SupplierRequestLogsPage() {
  const { supplierRequestLogs } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream Carrier Request & Dispatch Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Auditing HTTP and SMPP dispatches sent from Sales Boostify to upstream SMS providers
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3 font-sans">Supplier Carrier</th>
                <th className="py-2.5 px-3">Method & Target Endpoint</th>
                <th className="py-2.5 px-3">Status Code</th>
                <th className="py-2.5 px-3">Latency</th>
                <th className="py-2.5 px-3">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {supplierRequestLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-slate-500">{formatDateTime(log.timestamp)}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/suppliers/${log.supplierId}`} className="text-blue-600 hover:underline">
                      {log.supplierName}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">
                    {log.method} {log.endpoint}
                  </td>
                  <td className="py-2.5 px-3 font-bold">{log.statusCode}</td>
                  <td className="py-2.5 px-3">{log.latencyMs} ms</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={log.status} />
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
