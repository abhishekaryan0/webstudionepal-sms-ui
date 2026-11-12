"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Radio,
  RefreshCw,
  Zap,
  Play,
  Pause,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Server,
  ArrowRight,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const INITIAL_TICKS = [
  { second: "00", incoming: 480, outgoing: 478, delivered: 472, failed: 6 },
  { second: "05", incoming: 520, outgoing: 518, delivered: 512, failed: 6 },
  { second: "10", incoming: 540, outgoing: 538, delivered: 532, failed: 6 },
  { second: "15", incoming: 510, outgoing: 508, delivered: 502, failed: 6 },
  { second: "20", incoming: 590, outgoing: 588, delivered: 580, failed: 8 },
  { second: "25", incoming: 530, outgoing: 528, delivered: 524, failed: 4 },
  { second: "30", incoming: 560, outgoing: 558, delivered: 552, failed: 6 },
  { second: "35", incoming: 542, outgoing: 540, delivered: 535, failed: 5 },
];

export default function TrafficMonitorPage() {
  const { smppSessions, simulateIncomingTraffic } = useAppData();
  const [ticks, setTicks] = useState(INITIAL_TICKS);
  const [isLiveActive, setIsLiveActive] = useState(true);
  const [currentTps, setCurrentTps] = useState(542);

  const handleManualTick = () => {
    simulateIncomingTraffic();
    const newSec = (ticks.length * 5 % 60).toString().padStart(2, "0");
    const delta = Math.floor(Math.random() * 40) - 20;
    const nextIncoming = Math.max(450, currentTps + delta);
    const nextDelivered = Math.floor(nextIncoming * 0.988);
    const nextFailed = nextIncoming - nextDelivered;

    setCurrentTps(nextIncoming);
    setTicks((prev) => [
      ...prev.slice(1),
      {
        second: `${newSec}s`,
        incoming: nextIncoming,
        outgoing: nextIncoming - 2,
        delivered: nextDelivered,
        failed: nextFailed,
      },
    ]);
    toast.success("Simulated tick packet processed");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Live Real-Time Traffic Monitor & TPS Scope
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              HIGH FREQUENCY SCOPE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Real-time packet visualization: Ingress rate, carrier egress, delivery confirmations, and drops
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleManualTick}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 transition shadow-sm font-mono"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-400" />
            <span>Generate Ingress Tick</span>
          </button>
        </div>
      </div>

      {/* KPI Scope */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          title="Instantaneous TPS"
          value={`${currentTps} msg/s`}
          subtitle="Real-time Throughput"
          icon={Zap}
          highlightColor="blue"
        />
        <StatCard
          title="Egress Carrier Rate"
          value={`${currentTps - 2} msg/s`}
          subtitle="Dispatched to Nepal Provider"
          icon={Server}
          highlightColor="emerald"
        />
        <StatCard
          title="Delivery Acks"
          value={`${Math.floor(currentTps * 0.988)} msg/s`}
          subtitle="DLR DELIVRD Normalized"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Droppage / Error Rate"
          value="5-8 msg/s"
          subtitle="1.1% Expected Rejections"
          icon={AlertTriangle}
          highlightColor="rose"
        />
      </div>

      {/* Live Chart */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 status-pulse-green"></span>
            <h2 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">
              High-Frequency TPS Waveform (5-Second Sample Windows)
            </h2>
          </div>
          <div className="text-[11px] font-mono text-slate-500 flex items-center gap-4">
            <span className="flex items-center gap-1 text-blue-600">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span> Incoming SMS
            </span>
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Delivered SMS
            </span>
            <span className="flex items-center gap-1 text-rose-600">
              <span className="w-2 h-2 bg-rose-500 rounded-full"></span> Failed SMS
            </span>
          </div>
        </div>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={ticks} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="second" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", border: "none", borderRadius: "6px", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
              />
              <Line type="monotone" dataKey="incoming" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} name="Incoming TPS" />
              <Line type="monotone" dataKey="delivered" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} name="Delivered TPS" />
              <Line type="monotone" dataKey="failed" stroke="#EF4444" strokeWidth={1.5} dot={{ r: 2 }} name="Failed TPS" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
