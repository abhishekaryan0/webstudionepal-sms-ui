"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  Radio,
  KeyRound,
  ShieldCheck,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber } from "@/lib/utils";

export default function CustomerConnectionsPage() {
  const { customers, smppAccounts, httpAccounts, smppSessions } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const boundSessionsCount = smppSessions.filter((s) => s.status === "Bound").length;
  const activeHttpCount = httpAccounts.filter((h) => h.status === "Active").length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Customer Connectivity Matrix
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              DOWNSTREAM INGRESS
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Holistic view of downstream client connection topologies, protocols, and interface health
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Active SMPP Binds"
          value={boundSessionsCount}
          subtitle="Port 2775 Transceiver/Transmitter"
          icon={Radio}
          highlightColor="blue"
        />
        <StatCard
          title="Active HTTP API Users"
          value={activeHttpCount}
          subtitle="REST API v1 Authorization"
          icon={KeyRound}
          highlightColor="cyan"
        />
        <StatCard
          title="Connected Wholesale Gateways"
          value={customers.length}
          subtitle="All downstream accounts healthy"
          icon={ShieldCheck}
          highlightColor="emerald"
        />
      </div>

      {/* Connectivity Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between">
          <div className="relative w-72 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Filter customer connection..."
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
                <th className="py-2.5 px-3 font-sans">Customer Gateway</th>
                <th className="py-2.5 px-3">Supported Protocol</th>
                <th className="py-2.5 px-3">SMPP System IDs</th>
                <th className="py-2.5 px-3">Active SMPP Binds</th>
                <th className="py-2.5 px-3">HTTP API User</th>
                <th className="py-2.5 px-3">Current Ingress TPS</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers
                .filter((c) => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.code.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((cust) => {
                  const custSmpp = smppAccounts.filter((a) => a.customerId === cust.id);
                  const custHttp = httpAccounts.filter((h) => h.customerId === cust.id);
                  const activeBinds = smppSessions.filter((s) => s.customerId === cust.id && s.status === "Bound").length;

                  return (
                    <tr key={cust.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-sans">
                        <Link href={`/customers/${cust.id}`} className="font-bold text-blue-600 hover:underline">
                          {cust.name}
                        </Link>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {cust.platformName} ({cust.code})
                        </span>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                          {cust.connectionType}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {custSmpp.length > 0 ? (
                          custSmpp.map((a) => a.systemId).join(", ")
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {activeBinds > 0 ? (
                          <span className="text-emerald-600 font-bold flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-pulse-green"></span>
                            {activeBinds} Binds
                          </span>
                        ) : (
                          <span className="text-slate-400">0</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700">
                        {custHttp.length > 0 ? (
                          custHttp.map((h) => h.username).join(", ")
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">
                        {cust.currentTps} TPS
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={cust.status} />
                      </td>
                      <td className="py-2.5 px-3 text-right font-sans">
                        <Link
                          href={`/customers/${cust.id}`}
                          className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                        >
                          Manage Links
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
