"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, ShieldCheck, RotateCw, ArrowRight } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function FailoverPage() {
  const { suppliers } = useAppData();
  const [autoFailover, setAutoFailover] = useState(true);
  const [timeoutThreshold, setTimeoutThreshold] = useState(3500);
  const [maxRetries, setMaxRetries] = useState(3);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Failover and carrier circuit-breaker parameters updated!");
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Automated Failover & Circuit Breaker Configuration
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Automatic rerouting when upstream carrier latency spikes, timeouts occur, or HTTP 5xx errors exceed thresholds
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 font-mono text-xs">
        {/* Failover Settings Form */}
        <Card className="p-5 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm uppercase text-blue-600 font-mono">
            Circuit Breaker Thresholds
          </h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
              <div>
                <strong className="text-slate-900 block font-sans">Automated Carrier Failover</strong>
                <span className="text-[11px] text-slate-500">Automatically divert traffic to backup supplier upon error</span>
              </div>
              <Switch
                checked={autoFailover}
                onCheckedChange={setAutoFailover}
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Upstream Timeout Trigger (ms)</label>
              <Input
                type="number"
                value={timeoutThreshold}
                onChange={(e) => setTimeoutThreshold(Number(e.target.value))}
                className="w-full"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Messages taking longer than {timeoutThreshold}ms trigger immediate standby route switch
              </span>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Consecutive Failure Threshold (Retries)</label>
              <Input
                type="number"
                value={maxRetries}
                onChange={(e) => setMaxRetries(Number(e.target.value))}
                className="w-full"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Trips circuit breaker after {maxRetries} failed submissions
              </span>
            </div>

            <Button
              type="submit"
            >
              Update Failover Policy
            </Button>
          </form>
        </Card>

        {/* Live Fallback Routing Map */}
        <Card className="p-5 space-y-4">
          <h3 className="font-bold text-slate-900 text-sm uppercase text-emerald-600 font-mono">
            Active Fallback Route Pairings
          </h3>

          <div className="space-y-3 font-mono text-[11px]">
            <div className="p-3 border border-slate-200 rounded-md bg-slate-50 space-y-2">
              <span className="text-slate-400 block font-bold text-[10px]">ROUTE: NEPAL DIRECT TRAFFIC (+977)</span>
              <div className="flex items-center justify-between text-slate-800">
                <span className="font-bold text-blue-600">Nepal SMS Provider (SUP-NP-01)</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="font-bold text-emerald-600">South Asia Carrier (SUP-SA-03)</span>
              </div>
              <span className="text-[10px] text-slate-500 block">Switch on HTTP 504 / 3,500ms timeout</span>
            </div>

            <div className="p-3 border border-slate-200 rounded-md bg-slate-50 space-y-2">
              <span className="text-slate-400 block font-bold text-[10px]">ROUTE: GLOBAL TRANSIT TRAFFIC</span>
              <div className="flex items-center justify-between text-slate-800">
                <span className="font-bold text-blue-600">Global Route Tier-1 (SUP-GL-02)</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
                <span className="font-bold text-emerald-600">EuroTransit Direct (SUP-EU-04)</span>
              </div>
              <span className="text-[10px] text-slate-500 block">Switch on SMPP Unbind / Packet Loss</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
