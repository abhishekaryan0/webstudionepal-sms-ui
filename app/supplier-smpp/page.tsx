"use client";

import React from "react";
import Link from "next/link";
import { Terminal, Globe, RotateCw } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";

export default function SupplierSmppPage() {
  const { suppliers } = useAppData();
  const smppSuppliers = suppliers.filter((s) => s.protocol === "SMPP");

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream SMPP Client Connections
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Outbound SMPP v3.4 transceiver sessions connecting Sales Boostify to upstream carrier SMSCs
        </p>
      </div>

      <div className="space-y-4">
        {smppSuppliers.map((sup) => (
          <div key={sup.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm font-sans">{sup.name}</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">{sup.id}</span>
              </div>
              <StatusBadge status={sup.connectionStatus} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
              <div>
                <span className="text-slate-400 block mb-0.5">SMSC Host & Port:</span>
                <code className="bg-slate-100 p-2 rounded block text-slate-800">{sup.endpoint}</code>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">Bind Mode:</span>
                <span className="bg-slate-100 p-2 rounded block text-slate-800 font-bold">bind_transceiver (TRX)</span>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">System ID:</span>
                <span className="bg-slate-100 p-2 rounded block text-slate-800 font-bold">{sup.username}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] pt-1">
              <div>
                <span className="text-slate-400 block">Round-trip Latency:</span>
                <strong className="text-emerald-700">{sup.latencyMs} ms</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Current Throughput:</span>
                <strong className="text-blue-700">{sup.currentTps} TPS</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Enquire_Link Interval:</span>
                <span>30 seconds (Keep-Alive)</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
