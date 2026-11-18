"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ShieldCheck,
  RotateCw,
  ArrowRight,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Layers,
  Network,
  Activity,
  History,
} from "lucide-react";
import {
  failoverApi,
  routeGroupsApi,
  FailoverPolicyRecord,
  FailoverEventRecord,
  RouteGroupRecord,
} from "@/lib/api-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function FailoverPage() {
  const [policies, setPolicies] = useState<FailoverPolicyRecord[]>([]);
  const [activePolicy, setActivePolicy] = useState<FailoverPolicyRecord | null>(null);
  const [routeGroups, setRouteGroups] = useState<RouteGroupRecord[]>([]);
  const [events, setEvents] = useState<FailoverEventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    enabled: true,
    maxAttempts: 3,
    connectionTimeoutMs: 3500,
    responseTimeoutMs: 5000,
    failoverCooldownSec: 60,
    retryableErrorCodes: "504,502,503,429,TIMEOUT,ESME_RSYSERR,ESME_RTHROTTLED",
    nonRetryableErrorCodes: "400,401,403,ESME_RINVDSTADR,ESME_RINVSNDADR",
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [policiesRes, groupsRes, eventsRes] = await Promise.allSettled([
        failoverApi.getPolicies(),
        routeGroupsApi.list(),
        failoverApi.getEvents(20),
      ]);

      if (policiesRes.status === "fulfilled" && policiesRes.value.success) {
        const polList = policiesRes.value.data || [];
        setPolicies(polList);
        const defPolicy = polList.find((p) => p.isDefault) || polList[0];
        if (defPolicy) {
          setActivePolicy(defPolicy);
          setFormData({
            enabled: defPolicy.enabled,
            maxAttempts: defPolicy.maxAttempts,
            connectionTimeoutMs: defPolicy.connectionTimeoutMs,
            responseTimeoutMs: defPolicy.responseTimeoutMs,
            failoverCooldownSec: defPolicy.failoverCooldownSec,
            retryableErrorCodes: Array.isArray(defPolicy.retryableErrorCodes)
              ? defPolicy.retryableErrorCodes.join(",")
              : String(defPolicy.retryableErrorCodes || ""),
            nonRetryableErrorCodes: Array.isArray(defPolicy.nonRetryableErrorCodes)
              ? defPolicy.nonRetryableErrorCodes.join(",")
              : String(defPolicy.nonRetryableErrorCodes || ""),
          });
        }
      }

      if (groupsRes.status === "fulfilled" && groupsRes.value.success) {
        setRouteGroups(groupsRes.value.data || []);
      }

      if (eventsRes.status === "fulfilled" && eventsRes.value.success) {
        setEvents(eventsRes.value.data || []);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load failover configuration");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePolicy) return;

    setIsSaving(true);
    try {
      const res = await failoverApi.updatePolicy(activePolicy.id, {
        enabled: formData.enabled,
        maxAttempts: Number(formData.maxAttempts) || 3,
        connectionTimeoutMs: Number(formData.connectionTimeoutMs) || 3500,
        responseTimeoutMs: Number(formData.responseTimeoutMs) || 5000,
        failoverCooldownSec: Number(formData.failoverCooldownSec) || 60,
        retryableErrorCodes: formData.retryableErrorCodes.split(",").map((s) => s.trim()).filter(Boolean),
        nonRetryableErrorCodes: formData.nonRetryableErrorCodes.split(",").map((s) => s.trim()).filter(Boolean),
      });

      if (res.success) {
        toast.success("Failover policy and circuit breaker parameters updated!");
        loadData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update failover policy");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Automated Failover & Circuit Breaker Configuration
            </h1>
            <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded uppercase">
              HIGH AVAILABILITY
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Automatic rerouting when upstream carrier latency spikes, timeouts occur, or HTTP 5xx errors exceed thresholds
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/route-groups">
              <Network className="w-3.5 h-3.5" />
              <span>Route Groups</span>
            </Link>
          </Button>

          <Button onClick={loadData} variant="outline" size="sm">
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mx-auto" />
          <p>Loading failover policies, please wait...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono text-xs">
          {/* Failover Settings Form */}
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 text-sm uppercase text-blue-600 font-mono">
                Circuit Breaker Thresholds
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">
                Policy: {activePolicy?.name || "Wholesale Engine"}
              </span>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
                <div>
                  <strong className="text-slate-900 block font-sans">Automated Carrier Failover</strong>
                  <span className="text-[11px] text-slate-500">
                    Automatically divert traffic to backup supplier upon error or timeout
                  </span>
                </div>
                <Switch
                  checked={formData.enabled}
                  onCheckedChange={(v) => setFormData({ ...formData, enabled: v })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">
                    Connection Timeout (ms)
                  </label>
                  <Input
                    type="number"
                    value={formData.connectionTimeoutMs}
                    onChange={(e) => setFormData({ ...formData, connectionTimeoutMs: Number(e.target.value) })}
                    className="w-full text-xs font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Socket connect timeout
                  </span>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">
                    Response Timeout (ms)
                  </label>
                  <Input
                    type="number"
                    value={formData.responseTimeoutMs}
                    onChange={(e) => setFormData({ ...formData, responseTimeoutMs: Number(e.target.value) })}
                    className="w-full text-xs font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Ack wait ceiling
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">
                    Max Retry Attempts
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={formData.maxAttempts}
                    onChange={(e) => setFormData({ ...formData, maxAttempts: Number(e.target.value) })}
                    className="w-full text-xs font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Max supplier hops per SMS
                  </span>
                </div>

                <div>
                  <label className="block text-slate-600 font-semibold mb-1 text-[11px]">
                    Circuit Cooldown (sec)
                  </label>
                  <Input
                    type="number"
                    min="10"
                    value={formData.failoverCooldownSec}
                    onChange={(e) => setFormData({ ...formData, failoverCooldownSec: Number(e.target.value) })}
                    className="w-full text-xs font-mono"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Standby wait before recovery
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1 text-[11px]">
                  Retryable Error Codes (Triggers Failover)
                </label>
                <Input
                  type="text"
                  value={formData.retryableErrorCodes}
                  onChange={(e) => setFormData({ ...formData, retryableErrorCodes: e.target.value })}
                  className="w-full text-xs font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Comma-separated status codes (e.g. 504, 502, 503, 429, TIMEOUT)
                </span>
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1 text-[11px]">
                  Non-Retryable Codes (Do NOT Failover)
                </label>
                <Input
                  type="text"
                  value={formData.nonRetryableErrorCodes}
                  onChange={(e) => setFormData({ ...formData, nonRetryableErrorCodes: e.target.value })}
                  className="w-full text-xs font-mono"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  Client errors (e.g. 400, 401, 403, ESME_RINVDSTADR)
                </span>
              </div>

              <Button type="submit" disabled={isSaving} size="sm">
                {isSaving ? "Updating Policy..." : "Update Failover Policy"}
              </Button>
            </form>
          </Card>

          {/* Active Route Group Pairings */}
          <div className="space-y-4">
            <Card className="p-5 space-y-4">
              <h3 className="font-bold text-slate-900 text-sm uppercase text-emerald-600 font-mono">
                Active Fallback Carrier Pairings
              </h3>

              <div className="space-y-3 font-mono text-[11px]">
                {routeGroups.length === 0 ? (
                  <p className="text-slate-400 italic">No route groups configured yet.</p>
                ) : (
                  routeGroups.map((rg) => {
                    const sorted = rg.members.slice().sort((a, b) => a.priorityOrder - b.priorityOrder);
                    const primary = sorted[0];
                    const failovers = sorted.slice(1);

                    return (
                      <div key={rg.id} className="p-3 border border-slate-200 rounded-md bg-slate-50 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 block font-bold text-[10px]">
                            GROUP: {rg.name.toUpperCase()} ({rg.groupCode})
                          </span>
                          <span className="text-[10px] text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded font-bold">
                            {rg.strategy}
                          </span>
                        </div>

                        {primary ? (
                          <div className="flex items-center justify-between text-slate-800">
                            <span className="font-bold text-blue-600">
                              {primary.supplier.name} (Tier 1)
                            </span>
                            <ArrowRight className="w-4 h-4 text-slate-400" />
                            <span className="font-bold text-emerald-600">
                              {failovers.length > 0
                                ? `${failovers[0].supplier.name} (Tier 2)`
                                : "No Backup Attached"}
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">No carriers in group</span>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </Card>

            {/* Recent Failover Triggers */}
            <Card className="p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h4 className="font-bold text-slate-900 uppercase font-mono text-xs">
                  Recent Failover Events
                </h4>
                <History className="w-3.5 h-3.5 text-slate-400" />
              </div>

              {events.length === 0 ? (
                <div className="p-4 text-center text-slate-400 font-mono text-[11px]">
                  No recent carrier circuit breaker trips or failover events recorded.
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto font-mono text-[11px]">
                  {events.map((ev) => (
                    <div key={ev.id} className="p-2 bg-slate-50 border border-slate-200 rounded flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-800 block">{ev.messageId}</span>
                        <span className="text-[10px] text-slate-400">{ev.primarySupplier} &rarr; {ev.failoverSupplier}</span>
                      </div>
                      <span className="text-[10px] text-amber-700 bg-amber-100 px-1.5 py-0.5 rounded font-bold">
                        {ev.reason}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
