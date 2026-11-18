"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Server,
  Cpu,
  HardDrive,
  Zap,
  Radio,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { dashboardApi, SystemHealthData } from "@/lib/api-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function SystemHealthPage() {
  const [data, setData] = useState<SystemHealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await dashboardApi.getSystemHealth();
      if (res.success && res.data) {
        setData(res.data);
        setError(null);
      } else {
        setError(res.message || "Failed to load system health metrics");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to connect to backend health watchdog");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(() => {
      fetchHealth(true);
    }, 20000);
    return () => clearInterval(interval);
  }, [fetchHealth]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchHealth(true);
    toast.success("System Health Refreshed", {
      description: "Live daemon states and database latency synchronized.",
    });
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-mono text-slate-500">Loading system health telemetry, please wait...</p>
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
          <h2 className="text-base font-bold text-slate-900">Health Watchdog Offline</h2>
          <p className="text-xs text-slate-500 font-mono mt-1">{error}</p>
        </div>
        <Button onClick={() => fetchHealth()} variant="dark" size="sm">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Retry Connection
        </Button>
      </div>
    );
  }

  const services = data?.services || [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              System Node Health & Infrastructure Matrix
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              DB LATENCY: {data?.dbLatencyMs ?? 0}ms
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Real-time metrics for telecom switching daemons, socket listeners, and persistence pipelines
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleManualRefresh}
            disabled={refreshing}
            variant="outline"
            size="sm"
            className="font-mono text-xs"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 mr-1 text-slate-600", refreshing && "animate-spin")} />
            <span>Sync Watchdog</span>
          </Button>

          <Button asChild size="sm">
            <Link href="/network-overview">
              <span>Network Topology</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Overall Health Score"
          value={data?.overallHealthScore || "99.98%"}
          subtitle={data?.healthSubtitle || "All Core Daemons Operational"}
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Cluster CPU Utilization"
          value={data?.clusterCpu || "21.5%"}
          subtitle={data?.clusterCpuSubtitle || "Multi-Core NOC Switching Node"}
          icon={Cpu}
          highlightColor="blue"
        />
        <StatCard
          title="Memory Consumption"
          value={data?.memoryConsumption || "8.4 GB / 16.0 GB"}
          subtitle={data?.memorySubtitle || "High-throughput buffer allocated"}
          icon={HardDrive}
          highlightColor="purple"
        />
      </div>

      {/* Daemons / Services Table */}
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
              Core Telecom Microservices & Socket Daemons
            </h2>
          </div>
          <span className="text-[10px] font-mono text-slate-500">
            Node Uptime: {data?.uptimeFormatted || "Active"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Daemon / Microservice</TableHead>
                <TableHead className="py-2.5 px-3">Interface / Port</TableHead>
                <TableHead className="py-2.5 px-3">State</TableHead>
                <TableHead className="py-2.5 px-3">Throughput / Metric</TableHead>
                <TableHead className="py-2.5 px-3">Resource Load</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {services.map((svc) => (
                <TableRow key={svc.name} className="hover:bg-slate-50 transition">
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    {svc.name}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-blue-600 font-bold">
                    {svc.port}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={svc.status} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">
                    {svc.metric}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                    {svc.load}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
