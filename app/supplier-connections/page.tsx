"use client";

import React from "react";
import Link from "next/link";
import { Network, Server, Globe, RotateCw, CheckCircle2 } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";

export default function SupplierConnectionsPage() {
  const { suppliers, testSupplierConnection } = useAppData();

  const handleTest = async (id: string, name: string) => {
    try {
      const res = await testSupplierConnection(id);
      toast.success(`Ping test to ${name} passed!`, {
        description: `Status: ${res.status} (Latency: ${res.latency}ms)`,
      });
    } catch {
      toast.error(`Ping to ${name} failed`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream Carrier Connection Topology
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Active peering and transit interconnects to upstream Nepal and international carriers
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {suppliers.map((sup) => (
          <div key={sup.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 text-sm font-sans">{sup.name}</span>
              <StatusBadge status={sup.connectionStatus} />
            </div>

            <div className="space-y-1.5 text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Interconnect:</span>
                <strong className="text-slate-800">{sup.protocol}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Region:</span>
                <span>{sup.country}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Latency:</span>
                <span className="text-emerald-700 font-bold">{sup.latencyMs} ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Live Load:</span>
                <span className="text-blue-700 font-bold">{sup.currentTps} TPS</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => handleTest(sup.id, sup.name)}
                className="px-2.5 py-1 text-[11px] bg-slate-900 text-white rounded hover:bg-slate-800 flex items-center gap-1.5"
              >
                <RotateCw className="w-3 h-3" />
                <span>Test Ping</span>
              </button>
              <Link
                href={`/suppliers/${sup.id}`}
                className="text-xs text-blue-600 font-sans font-semibold hover:underline"
              >
                Configure &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
