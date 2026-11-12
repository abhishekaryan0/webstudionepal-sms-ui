"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Activity, Server, RotateCw, CheckCircle2, AlertTriangle } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";

export default function SupplierHealthPage() {
  const { suppliers, testSupplierConnection } = useAppData();
  const [testingId, setTestingId] = useState<string | null>(null);

  const handleTest = async (id: string, name: string) => {
    setTestingId(id);
    try {
      const res = await testSupplierConnection(id);
      toast.success(`Health test passed for ${name}`, {
        description: `Endpoint active: 200 OK (${res.latency}ms)`,
      });
    } catch {
      toast.error(`Health test failed for ${name}`);
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream Carrier Health & Quality Matrix
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Real-time round-trip latency, delivery acknowledgment rates, and timeout tracking
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map((sup) => (
          <div key={sup.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <span className="font-bold text-slate-900 text-sm font-sans block">{sup.name}</span>
                <span className="text-[10px] text-slate-400">{sup.id} &bull; {sup.country}</span>
              </div>
              <StatusBadge status={sup.connectionStatus} />
            </div>

            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                <span className="text-slate-400 block text-[10px]">ROUND-TRIP LATENCY</span>
                <strong className="text-lg text-emerald-700 font-sans">{sup.latencyMs} ms</strong>
              </div>
              <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                <span className="text-slate-400 block text-[10px]">DELIVERY SUCCESS</span>
                <strong className="text-lg text-blue-700 font-sans">{sup.deliverySuccessRate.toFixed(1)}%</strong>
              </div>
            </div>

            <div className="space-y-1 text-slate-600 text-[11px]">
              <div className="flex justify-between">
                <span className="text-slate-400">Current Load:</span>
                <strong className="text-slate-900">{sup.currentTps} / {sup.tpsLimit} TPS</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Endpoint:</span>
                <span className="truncate max-w-[200px] text-slate-800">{sup.endpoint}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleTest(sup.id, sup.name)}
                disabled={testingId === sup.id}
                className="px-3 py-1 bg-slate-900 text-white rounded text-[11px] font-sans font-semibold hover:bg-slate-800 flex items-center gap-1.5 disabled:opacity-50"
              >
                <RotateCw className={`w-3 h-3 ${testingId === sup.id ? "animate-spin" : ""}`} />
                <span>Run Heartbeat Ping</span>
              </button>
              <Link href={`/suppliers/${sup.id}`} className="text-blue-600 font-sans font-semibold hover:underline">
                View Full Metrics &rarr;
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
