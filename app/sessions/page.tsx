"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Radio,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  PowerOff,
  History,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";

export default function SessionsPage() {
  const { smppSessions, disconnectSmppSession, updateCustomer, customers } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredSessions = smppSessions.filter((s) => {
    const matchesSearch =
      s.sessionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.remoteIp.includes(searchTerm);
    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDisconnect = (sessionId: string, customerName: string) => {
    disconnectSmppSession(sessionId);
    toast.warning(`Session ${sessionId} disconnected`, {
      description: `Sent UNBIND_RESP and closed TCP socket on port 2775 for ${customerName}`,
    });
  };

  const handleSuspend = (customerId: string, customerName: string) => {
    updateCustomer(customerId, { status: "Suspended" });
    toast.error(`Suspended account ${customerName}`, {
      description: "All binds dropped and message submission barred.",
    });
  };

  const boundCount = smppSessions.filter((s) => s.status === "Bound").length;
  const totalSessionTps = smppSessions.reduce(
    (acc, s) => acc + (s.status === "Bound" ? s.currentTps : 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Real-Time SMPP Session Monitor
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              {boundCount} Active TCP Binds
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Live carrier sockets connected to Sales Boostify SMPP Server daemon on port 2775
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="bg-slate-900 text-white px-3 py-1.5 rounded-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 status-pulse-green"></span>
            <span>TOTAL SMPP TPS:</span>
            <strong className="text-blue-400">{totalSessionTps} msg/s</strong>
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80 font-mono">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Session ID, System ID, IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 font-mono">
          <span className="text-slate-500 text-[11px]">Bind Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-1 px-2 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">All States</option>
            <option value="Bound">Bound (Online)</option>
            <option value="Idle">Idle</option>
            <option value="Disconnected">Disconnected</option>
          </select>
        </div>
      </div>

      {/* Sessions Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Session ID</th>
                <th className="py-2.5 px-3 font-sans">Customer Platform</th>
                <th className="py-2.5 px-3">System ID</th>
                <th className="py-2.5 px-3">Remote Client IP:Port</th>
                <th className="py-2.5 px-3">Bind Type</th>
                <th className="py-2.5 px-3">Connected Time</th>
                <th className="py-2.5 px-3">Last Packet</th>
                <th className="py-2.5 px-3">Msgs Ingress</th>
                <th className="py-2.5 px-3">Live TPS</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Operator Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSessions.map((sess) => (
                <tr key={sess.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-blue-600 block">{sess.sessionId}</span>
                  </td>
                  <td className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/customers/${sess.customerId}`}
                      className="font-semibold text-slate-800 hover:text-blue-600"
                    >
                      {sess.customerName}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    {sess.systemId}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {sess.remoteIp}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                      {sess.bindType}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">
                    {sess.connectedAt.slice(11, 19)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">
                    {sess.lastActivity.slice(11, 19)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 font-semibold">
                    {formatNumber(sess.messagesSubmitted)}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">
                    {sess.currentTps > 0 ? (
                      <span className="text-emerald-600">{sess.currentTps} TPS</span>
                    ) : (
                      <span className="text-slate-400">0 TPS</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={sess.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      {sess.status === "Bound" ? (
                        <button
                          onClick={() => handleDisconnect(sess.sessionId, sess.customerName)}
                          className="px-2 py-1 text-[10px] font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 rounded border border-rose-200 transition"
                          title="Send unbind and close TCP session"
                        >
                          Disconnect
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[10px] font-mono">Terminated</span>
                      )}
                      <Link
                        href={`/customers/${sess.customerId}`}
                        className="p-1 text-slate-400 hover:text-slate-700 rounded hover:bg-slate-100"
                        title="View Customer Details"
                      >
                        <History className="w-3.5 h-3.5" />
                      </Link>
                    </div>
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
