"use client";

import React, { useState, useEffect, useCallback } from "react";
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
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber, cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { dashboardApi, TrafficMonitorData } from "@/lib/api-client";

export default function TrafficMonitorPage() {
  const [data, setData] = useState<TrafficMonitorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTraffic = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await dashboardApi.getTrafficMonitor();
      if (res.success && res.data) {
        setData(res.data);
        setError(null);
      } else {
        setError(res.message || "Failed to load traffic scope");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to connect to switching telemetry");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTraffic();
  }, [fetchTraffic]);

  // High-frequency polling when live scope is enabled
  useEffect(() => {
    if (!isLiveActive) return;
    const interval = setInterval(() => {
      fetchTraffic(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [isLiveActive, fetchTraffic]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchTraffic(true);
    toast.success("Traffic Telemetry Synchronized", {
      description: "High-frequency packet waveform updated from switching core.",
    });
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-mono text-slate-500">Loading live traffic scope, please wait...</p>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 max-w-md mx-auto text-center">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">Traffic Monitor Unavailable</h2>
          <p className="text-xs text-slate-500 font-mono mt-1">{error}</p>
        </div>
        <Button onClick={() => fetchTraffic()} variant="dark" size="sm">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Retry Connection
        </Button>
      </div>
    );
  }

  const currentTps = data?.instantaneousTps ?? 0;
  const egressRate = data?.egressCarrierRate ?? 0;
  const deliveryAcks = data?.deliveryAcksRate ?? 0;
  const errorRate = data?.errorRate ?? 0;
  const ticks = data?.ticks ?? [];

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
          <Button
            onClick={() => setIsLiveActive((prev) => !prev)}
            variant={isLiveActive ? "outline" : "default"}
            size="sm"
            className="font-mono text-xs"
          >
            {isLiveActive ? (
              <>
                <Pause className="w-3.5 h-3.5 mr-1 text-amber-500" />
                <span>Pause Live Feed</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                <span>Resume Live Feed</span>
              </>
            )}
          </Button>

          <Button
            onClick={handleManualRefresh}
            disabled={refreshing}
            variant="dark"
            size="sm"
            className="font-mono text-xs"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 text-blue-400 mr-1", refreshing && "animate-spin")} />
            <span>Sync Telemetry</span>
          </Button>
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
          value={`${egressRate} msg/s`}
          subtitle="Dispatched to Upstream Routes"
          icon={Server}
          highlightColor="emerald"
        />
        <StatCard
          title="Delivery Acks"
          value={`${deliveryAcks} msg/s`}
          subtitle="DLR DELIVRD Normalized"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Droppage / Error Rate"
          value={`${errorRate} msg/s`}
          subtitle={data?.expectedRejectionsText || "0.0% Expected Rejections"}
          icon={AlertTriangle}
          highlightColor="rose"
        />
      </div>

      {/* Live Chart */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div className="flex items-center gap-2">
            <span className={cn("w-2.5 h-2.5 rounded-full", isLiveActive ? "bg-emerald-500 status-pulse-green" : "bg-amber-400")}></span>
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
              <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  border: "none",
                  borderRadius: "6px",
                  color: "#fff",
                  fontSize: "11px",
                  fontFamily: "monospace",
                }}
              />
              <Line
                type="monotone"
                dataKey="incoming"
                stroke="#2563EB"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                name="Incoming TPS"
              />
              <Line
                type="monotone"
                dataKey="delivered"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Delivered TPS"
              />
              <Line
                type="monotone"
                dataKey="failed"
                stroke="#EF4444"
                strokeWidth={1.5}
                dot={{ r: 2 }}
                name="Failed TPS"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
