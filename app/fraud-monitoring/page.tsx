"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldAlert, AlertTriangle, Lock, CheckCircle2 } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function FraudMonitoringPage() {
  const { fraudAlerts } = useAppData();
  const [alerts, setAlerts] = useState(fraudAlerts);

  const handleResolve = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Resolved" } : a))
    );
    toast.success("Security alert marked as resolved");
  };

  const handleBlockCustomer = (id: string, name: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Blocked" } : a))
    );
    toast.error(`Blocked traffic from ${name}`);
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Fraud & Anomaly Traffic Detection
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Real-time pattern monitoring: Sudden TPS surges, unauthorized destination cycling, SIM box probing, and rate breaches
        </p>
      </div>

      <div className="space-y-4">
        {alerts.map((alert) => (
          <Card
            key={alert.id}
            className="p-4 space-y-3 font-mono text-xs border-l-4 border-l-rose-500"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm font-sans block">{alert.customerName}</span>
                <span className="text-[10px] bg-rose-100 text-rose-800 px-1.5 py-0.2 rounded font-bold">
                  Risk Score: {alert.riskScore}/100
                </span>
                <StatusBadge status={alert.status} />
              </div>
              <span className="text-[10px] text-slate-400">{formatDateTime(alert.timestamp)}</span>
            </div>

            <div className="space-y-1 text-slate-700">
              <div>
                <span className="text-slate-400">Triggered Pattern:</span>
                <strong className="text-rose-700 ml-1.5 font-sans">{alert.ruleTriggered}</strong>
              </div>
              <div>
                <span className="text-slate-400">Anomaly Type:</span>
                <span className="ml-1.5">{alert.type}</span>
              </div>
              <div>
                <span className="text-slate-400">Destination Sample:</span>
                <code className="ml-1.5 text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{alert.destinationSample}</code>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2 font-sans">
              {alert.status === "Flagged" && (
                <>
                  <Button
                    onClick={() => handleResolve(alert.id)}
                    variant="secondary" size="xs"
                  >
                    Mark False Positive
                  </Button>
                  <Button
                    onClick={() => handleBlockCustomer(alert.id, alert.customerName)}
                    variant="destructive" size="xs"
                  >
                    Block Client Ingress
                  </Button>
                </>
              )}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
