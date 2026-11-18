"use client";

import React, { useState, useEffect, useCallback } from "react";
import { ShieldAlert, ShieldCheck, AlertTriangle, Lock, RefreshCw, CheckCircle2 } from "lucide-react";
import { monitoringApi, FraudAlertRecord } from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function FraudMonitoringPage() {
  const [alerts, setAlerts] = useState<FraudAlertRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchAlerts = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await monitoringApi.getFraudAlerts();
      if (res.success && Array.isArray(res.data)) {
        setAlerts(res.data);
      }
    } catch (err) {
      console.error("Failed to load fraud alerts:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleResolve = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await monitoringApi.resolveFraudAlert(id);
      if (res.success) {
        setAlerts((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: "Resolved" } : a))
        );
        toast.success("Security alert marked as resolved");
      } else {
        toast.error(res.message || "Failed to resolve alert");
      }
    } catch (err: any) {
      toast.error(err.message || "Error resolving alert");
    } finally {
      setProcessingId(null);
    }
  };

  const handleBlockCustomer = async (id: string, customerId: string, name: string) => {
    setProcessingId(id);
    try {
      const res = await monitoringApi.blockCustomerIngress(id, customerId);
      if (res.success) {
        setAlerts((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: "Blocked" } : a))
        );
        toast.error(`Suspended ingress for ${name}`);
      } else {
        toast.error(res.message || "Failed to block customer");
      }
    } catch (err: any) {
      toast.error(err.message || "Error blocking customer");
    } finally {
      setProcessingId(null);
    }
  };

  const flaggedCount = alerts.filter((a) => a.status === "Flagged").length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Fraud & Anomaly Traffic Detection
            </h1>
            {flaggedCount > 0 ? (
              <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded uppercase">
                {flaggedCount} Active Alert{flaggedCount > 1 ? "s" : ""}
              </span>
            ) : (
              <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
                Perimeter Secure
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Real-time pattern monitoring: Sudden TPS surges, unauthorized destination cycling, IP perimeter breaches, and rate violations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => fetchAlerts(true)}
            variant="outline"
            size="sm"
            disabled={loading || refreshing}
            className="h-8 gap-1.5 text-xs text-slate-600 font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-blue-600" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <Card className="py-20 flex flex-col items-center justify-center text-slate-500 space-y-3 font-mono border border-slate-200">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs font-medium">Loading security anomalies and fraud alerts, please wait...</p>
        </Card>
      ) : alerts.length === 0 ? (
        <Card className="py-16 text-center space-y-3 border border-slate-200">
          <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800 font-sans">No Active Fraud or Anomaly Alerts</h3>
            <p className="text-xs text-slate-500 font-mono max-w-md mx-auto mt-1">
              Perimeter ingress check passed. No unauthorized IP connections, rate breaches, or abnormal rejection spikes detected.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <Card
              key={alert.id}
              className={`p-4 space-y-3 font-mono text-xs border shadow-xs transition-colors ${
                alert.status === "Flagged"
                  ? "border-l-4 border-l-rose-500"
                  : alert.status === "Blocked"
                  ? "border-l-4 border-l-amber-500 bg-amber-50/20"
                  : "border-l-4 border-l-slate-300 bg-slate-50/40"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm font-sans block">{alert.customerName}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      alert.riskScore > 80
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    Risk Score: {alert.riskScore}/100
                  </span>
                  <StatusBadge status={alert.status} />
                </div>
                <span className="text-[10px] text-slate-400 whitespace-nowrap">
                  {formatDateTime(alert.timestamp)}
                </span>
              </div>

              <div className="space-y-1.5 text-slate-700">
                <div>
                  <span className="text-slate-400">Triggered Pattern:</span>
                  <strong className="text-rose-700 ml-1.5 font-sans">{alert.ruleTriggered}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Anomaly Type:</span>
                  <span className="ml-1.5 font-sans">{alert.type}</span>
                </div>
                <div>
                  <span className="text-slate-400">Target / Sample:</span>
                  <code className="ml-1.5 text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">
                    {alert.destinationSample}
                  </code>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2 font-sans">
                {alert.status === "Flagged" && (
                  <>
                    <Button
                      onClick={() => handleResolve(alert.id)}
                      variant="secondary"
                      size="xs"
                      disabled={processingId === alert.id}
                      className="text-xs"
                    >
                      Mark False Positive
                    </Button>
                    <Button
                      onClick={() => handleBlockCustomer(alert.id, alert.customerId, alert.customerName)}
                      variant="destructive"
                      size="xs"
                      disabled={processingId === alert.id}
                      className="text-xs"
                    >
                      Block Client Ingress
                    </Button>
                  </>
                )}
                {alert.status === "Blocked" && (
                  <span className="text-[11px] font-medium text-amber-700 flex items-center gap-1 font-mono">
                    <Lock className="w-3.5 h-3.5" /> Customer Ingress Suspended
                  </span>
                )}
                {alert.status === "Resolved" && (
                  <span className="text-[11px] font-medium text-emerald-700 flex items-center gap-1 font-mono">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Flag Marked False Positive
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
