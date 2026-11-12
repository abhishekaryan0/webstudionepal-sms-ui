"use client";

import React from "react";
import Link from "next/link";
import { Network, Globe, Radio, Server, ArrowRight } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";

export default function NetworkOverviewPage() {
  const { customers, suppliers, smppSessions } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Global Carrier Network & Peering Topology
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          End-to-end network overview: Downstream wholesale clients &rarr; Sales Boostify Central Switching Hub &rarr; Upstream Carriers
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left: Downstream Clients */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-bold text-slate-900 text-sm font-sans flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-blue-600" />
              Downstream Ingress Clients
            </span>
            <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">
              {customers.length} Nodes
            </span>
          </div>

          <div className="space-y-2">
            {customers.map((c) => (
              <div key={c.id} className="p-2.5 bg-slate-50 rounded border border-slate-200 text-[11px]">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>{c.name}</span>
                  <span className="text-blue-600">{c.currentTps} TPS</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {c.platformName} &bull; {c.country} ({c.connectionType})
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center: Sales Boostify Switching Core */}
        <div className="bg-slate-900 text-slate-200 rounded-lg p-5 shadow-md flex flex-col justify-between font-mono text-xs border border-slate-800">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <span className="font-bold text-white text-sm font-sans flex items-center gap-1.5">
                <Server className="w-4 h-4 text-cyan-400" />
                Sales Boostify Switching Hub
              </span>
              <span className="text-emerald-400 text-[10px] font-bold">CORE ONLINE</span>
            </div>

            <div className="space-y-3 text-[11px]">
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400 block text-[10px]">INGRESS INTERFACES</span>
                <strong className="text-white">Port 2775 (SMPP) & Port 443 (REST API)</strong>
              </div>
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400 block text-[10px]">ROUTING & SWITCHING ENGINE</span>
                <strong className="text-cyan-400">Low-Latency Routing Table (LCR Enabled)</strong>
              </div>
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400 block text-[10px]">REAL-TIME RECONCILIATION</span>
                <strong className="text-blue-400">3-Way Message ID Correlation Engine</strong>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 text-center text-slate-400 text-[10px]">
            Kathmandu NOC Node 1 & Singapore Transit Exchange
          </div>
        </div>

        {/* Right: Upstream Suppliers */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="font-bold text-slate-900 text-sm font-sans flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-emerald-600" />
              Upstream Carriers & SMSCs
            </span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-bold">
              {suppliers.length} Upstreams
            </span>
          </div>

          <div className="space-y-2">
            {suppliers.map((s) => (
              <div key={s.id} className="p-2.5 bg-slate-50 rounded border border-slate-200 text-[11px]">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>{s.name}</span>
                  <span className="text-emerald-700">{s.latencyMs}ms</span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {s.protocol} &bull; {s.country} &bull; {s.deliverySuccessRate}% DLR
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
