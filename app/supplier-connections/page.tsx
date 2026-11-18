"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Network, Server, Globe, RotateCw, CheckCircle2, RefreshCw, Loader2, ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { suppliersApi, type SupplierRecord, ApiClientError } from "@/lib/api-client";

export default function SupplierConnectionsPage() {
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);

  const fetchSuppliers = useCallback(async () => {
    try {
      const res = await suppliersApi.list();
      if (res.success && res.data) {
        setSuppliers(res.data.items);
      }
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : "Failed to load supplier connections";
      toast.error(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchSuppliers();
  };

  const handleTest = async (id: string, name: string) => {
    setTestingId(id);
    try {
      const res = await suppliersApi.testConnection(id);
      if (res.data?.success) {
        toast.success(`Ping test to ${name} passed!`, {
          description: `Status: ${res.data.status} (Latency: ${res.data.latencyMs}ms)`,
        });
      } else {
        toast.warning(`Ping to ${name}: ${res.data?.status || "Degraded"}`, {
          description: res.data?.message || "Upstream returned non-200 or timeout",
        });
      }
      fetchSuppliers();
    } catch (err: any) {
      toast.error(`Ping to ${name} failed`, {
        description: err?.message || "Connection timed out",
      });
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Upstream Carrier Connection Topology
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {suppliers.length} Carrier Links
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Active peering and transit interconnects to upstream Nepal and international carriers
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="h-8 text-xs font-mono self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <Card className="p-12 text-center text-slate-500 font-sans">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
          Loading carrier connection topology from database...
        </Card>
      ) : suppliers.length === 0 ? (
        <Card className="p-8 text-center text-slate-500 font-sans">
          No carrier connections provisioned yet. Add your first upstream carrier in{" "}
          <Link href="/suppliers" className="text-blue-600 hover:underline">
            Supplier Management
          </Link>
          .
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((sup) => (
            <Card key={sup.id} className="p-4 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 text-sm font-sans block">{sup.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{sup.code}</span>
                </div>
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

              <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                <Button
                  onClick={() => handleTest(sup.id, sup.name)}
                  disabled={testingId === sup.id}
                  variant="dark"
                  size="xs"
                  className="h-7 px-2.5 text-[10px]"
                >
                  <RotateCw
                    className={`w-3 h-3 mr-1 ${testingId === sup.id ? "animate-spin" : ""}`}
                  />
                  <span>Test Ping</span>
                </Button>
                <Link
                  href={`/suppliers/${sup.id}`}
                  className="text-xs text-blue-600 font-sans font-semibold hover:underline inline-flex items-center gap-1"
                >
                  Configure &rarr;
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
