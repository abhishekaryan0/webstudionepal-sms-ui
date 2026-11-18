"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Activity,
  Server,
  RotateCw,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Zap,
  Globe2,
} from "lucide-react";
import { suppliersApi, type SupplierRecord } from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";

export default function SupplierHealthPage() {
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testingAll, setTestingAll] = useState<boolean>(false);

  const fetchSuppliers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await suppliersApi.list({ limit: 100 });
      if (res.data?.items) {
        setSuppliers(res.data.items);
      } else {
        setSuppliers([]);
      }
    } catch (err: any) {
      console.error("Failed to load supplier health data:", err);
      setError(err?.message || "Failed to load supplier health matrix");
      toast.error("Failed to load supplier health data from backend");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleTest = async (id: string, name: string) => {
    setTestingId(id);
    try {
      const res = await suppliersApi.testConnection(id);
      const data = res.data;

      setSuppliers((prev) =>
        prev.map((s) =>
          s.id === id
            ? {
                ...s,
                connectionStatus: (data?.status || "CONNECTED") as any,
                latencyMs: data?.latencyMs ?? s.latencyMs,
              }
            : s
        )
      );

      if (data?.success) {
        toast.success(`Health test passed for ${name}`, {
          description: data.message || `Endpoint active: 200 OK (${data.latencyMs}ms)`,
        });
      } else {
        toast.error(`Health test failed for ${name}`, {
          description: data?.message || "Upstream endpoint unreachable",
        });
      }
    } catch (err: any) {
      toast.error(`Health test failed for ${name}`, {
        description: err?.message || "Connection timeout or refused",
      });
    } finally {
      setTestingId(null);
    }
  };

  const handleTestAll = async () => {
    if (suppliers.length === 0) return;
    setTestingAll(true);
    toast.info("Running health heartbeat checks across all suppliers...");

    let successCount = 0;
    for (const sup of suppliers) {
      try {
        const res = await suppliersApi.testConnection(sup.id);
        if (res.data?.success) successCount++;
        setSuppliers((prev) =>
          prev.map((s) =>
            s.id === sup.id
              ? {
                  ...s,
                  connectionStatus: (res.data?.status || "CONNECTED") as any,
                  latencyMs: res.data?.latencyMs ?? s.latencyMs,
                }
              : s
          )
        );
      } catch {
        // Continue testing rest
      }
    }

    setTestingAll(false);
    toast.success(`Health checks completed: ${successCount}/${suppliers.length} healthy.`);
  };

  // Compute live summary stats
  const totalSuppliers = suppliers.length;
  const connectedCount = suppliers.filter(
    (s) => s.connectionStatus === "CONNECTED" || s.status === "ACTIVE"
  ).length;
  const avgLatency =
    totalSuppliers > 0
      ? Math.round(suppliers.reduce((acc, s) => acc + (s.latencyMs || 0), 0) / totalSuppliers)
      : 0;
  const avgDelivery =
    totalSuppliers > 0
      ? (
          suppliers.reduce((acc, s) => acc + (s.deliverySuccessRate ?? 100), 0) / totalSuppliers
        ).toFixed(1)
      : "100.0";

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">
            Upstream Carrier Health & Quality Matrix
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Real-time round-trip latency, delivery acknowledgment rates, and timeout tracking
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleTestAll}
            disabled={testingAll || loading || suppliers.length === 0}
            variant="outline"
            size="sm"
            className="text-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 mr-1.5 ${testingAll ? "animate-spin" : ""}`} />
            Run All Checks
          </Button>
          <Button
            onClick={fetchSuppliers}
            disabled={loading}
            variant="dark"
            size="sm"
            className="text-xs"
          >
            <RotateCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Monitored Carriers"
          value={totalSuppliers.toString()}
          subtitle="Configured Upstreams"
          icon={Server}
          highlightColor="blue"
        />
        <StatCard
          title="Healthy Nodes"
          value={`${connectedCount} / ${totalSuppliers}`}
          subtitle="Active Connections"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Average Latency"
          value={`${avgLatency} ms`}
          subtitle="Round-trip Response"
          icon={Zap}
          highlightColor="purple"
        />
        <StatCard
          title="Delivery Acknowledgment"
          value={`${avgDelivery}%`}
          subtitle="Overall Quality Rate"
          icon={Activity}
          highlightColor="emerald"
        />
      </div>

      {/* Loading Skeleton */}
      {loading && suppliers.length === 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <Card key={i} className="p-4 space-y-3 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/3 mb-2" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-16 bg-slate-100 rounded" />
                <div className="h-16 bg-slate-100 rounded" />
              </div>
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </Card>
          ))}
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-800 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" />
            <span>{error}</span>
          </div>
          <Button onClick={fetchSuppliers} variant="outline" size="xs">
            Retry
          </Button>
        </div>
      )}

      {/* Empty State */}
      {!loading && suppliers.length === 0 && !error && (
        <Card className="p-12 text-center space-y-3">
          <Server className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800">No Upstream Carriers Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are currently no active supplier carrier connections configured in the database.
          </p>
          <div className="pt-2">
            <Link href="/suppliers">
              <Button variant="dark" size="sm" className="text-xs">
                Manage Suppliers
              </Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Grid of Carrier Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suppliers.map((sup) => {
          const isTesting = testingId === sup.id || testingAll;
          const status = sup.connectionStatus || "DISCONNECTED";

          return (
            <Card key={sup.id} className="p-4 space-y-3 font-mono text-xs hover:border-slate-300 transition-colors">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <span className="font-bold text-slate-900 text-sm font-sans block">{sup.name}</span>
                  <span className="text-[10px] text-slate-400">
                    {sup.code} &bull; {sup.country} &bull; {sup.protocol}
                  </span>
                </div>
                <StatusBadge status={status} />
              </div>

              <div className="grid grid-cols-2 gap-3 text-[11px]">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">ROUND-TRIP LATENCY</span>
                  <strong
                    className={`text-lg font-sans ${
                      (sup.latencyMs || 0) < 150
                        ? "text-emerald-700"
                        : (sup.latencyMs || 0) < 500
                        ? "text-amber-700"
                        : "text-rose-700"
                    }`}
                  >
                    {sup.latencyMs || 0} ms
                  </strong>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">DELIVERY SUCCESS</span>
                  <strong className="text-lg text-blue-700 font-sans">
                    {(sup.deliverySuccessRate ?? 100).toFixed(1)}%
                  </strong>
                </div>
              </div>

              <div className="space-y-1.5 text-slate-600 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-400">Current Load:</span>
                  <strong className="text-slate-900">
                    {sup.currentTps || 0} / {sup.tpsLimit || 100} TPS
                  </strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Upstream Host:</span>
                  <span className="truncate max-w-[220px] text-slate-800 font-semibold" title={sup.apiBaseUrl || sup.endpoint || ""}>
                    {sup.apiBaseUrl || sup.endpoint || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">DLR Callback:</span>
                  <span className="text-slate-700">
                    {sup.dlrSupported ? "Enabled (Real-time)" : "Disabled"}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <Button
                  onClick={() => handleTest(sup.id, sup.name)}
                  disabled={isTesting}
                  variant="dark"
                  size="xs"
                >
                  <RotateCw className={`w-3 h-3 mr-1 ${isTesting ? "animate-spin" : ""}`} />
                  <span>Run Heartbeat Ping</span>
                </Button>
                <Link
                  href={`/suppliers/${sup.id}`}
                  className="text-blue-600 font-sans font-semibold hover:underline"
                >
                  View Full Metrics &rarr;
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
