"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  Radio,
  KeyRound,
  CheckCircle2,
  RefreshCw,
  Loader2,
  Globe,
  ShieldCheck,
  Settings,
} from "lucide-react";
import {
  customersApi,
  type CustomerDlrCallbackRecord,
  ApiClientError,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function DlrCallbacksPage() {
  const [callbacks, setCallbacks] = useState<CustomerDlrCallbackRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    httpWebhooksConfigured: 0,
    activeSmppAccounts: 0,
  });

  const fetchCallbacks = useCallback(async () => {
    try {
      setLoading(true);
      const res = await customersApi.listDlrCallbacks();
      if (res.data) {
        setCallbacks(res.data.items || []);
        if (res.data.stats) {
          setStats(res.data.stats);
        }
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load DLR callbacks";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCallbacks();
  }, [fetchCallbacks]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCallbacks();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Customer DLR Return Channel Management
            </h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded uppercase">
              DELIVERY DISPATCH
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Delivery receipt return channels: SMPP deliver_sm PDU streaming vs. HTTP Webhook callbacks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className="h-8 text-xs font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-mono">
            <Link href="/dlr">
              DLR Center
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Monitored Customers"
          value={stats.totalCustomers}
          subtitle="Provisioned Client Gateways"
          icon={ArrowRightLeft}
          highlightColor="blue"
        />
        <StatCard
          title="HTTP Webhook Endpoints"
          value={stats.httpWebhooksConfigured}
          subtitle="Listening Callback URLs"
          icon={Globe}
          highlightColor="emerald"
        />
        <StatCard
          title="SMPP deliver_sm Streams"
          value={stats.activeSmppAccounts}
          subtitle="Active PDU Return Channels"
          icon={Radio}
          highlightColor="purple"
        />
      </div>

      {/* Customer Return Channels List */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 font-sans">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
          Loading customer DLR return channel configurations...
        </div>
      ) : callbacks.length === 0 ? (
        <Card className="p-12 text-center text-slate-500 font-sans space-y-3">
          <ArrowRightLeft className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
          <div className="text-sm font-semibold text-slate-700">No customers provisioned</div>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Customer accounts will appear here once created via the Customers module.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {callbacks.map((c) => {
            const hasWebhook = !!c.webhookUrl;
            const isSmpp = c.connectionType === "SMPP" || c.connectionType === "BOTH";

            return (
              <Card key={c.customerId} className="p-4 space-y-3 font-mono text-xs">
                {/* Header Row */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/customers/${c.customerId}`}
                        className="font-bold text-slate-900 text-sm font-sans hover:text-blue-600 hover:underline"
                      >
                        {c.displayName}
                      </Link>
                      <span className="text-[10px] font-mono bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                        {c.customerCode}
                      </span>
                      {c.companyName && (
                        <span className="text-xs text-slate-500 font-sans">
                          ({c.companyName})
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                      Connection Protocol: {c.connectionType} &bull; ID: {c.customerId}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.accountStatus} />
                    <Button asChild variant="ghost" size="xs" className="h-7 text-xs font-mono">
                      <Link href={`/customers/${c.customerId}`}>
                        <Settings className="w-3.5 h-3.5 mr-1" />
                        Configure
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Return Channels Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
                  {/* SMPP Deliver_sm */}
                  <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5 text-blue-600" />
                        <strong className="text-blue-700 font-sans">
                          SMPP deliver_sm PDU Stream
                        </strong>
                      </div>
                      <span className="text-slate-400 font-mono text-[10px]">
                        {isSmpp ? "Transceiver Binds" : "Protocol: HTTP"}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px] leading-relaxed">
                      Real-time binary PDU return directly into customer&apos;s bound SMPP receiver/transceiver sessions.
                    </p>
                    <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between">
                      <span className="text-slate-500 font-sans text-[10px]">Return Status:</span>
                      <span
                        className={`font-bold font-mono text-[11px] ${
                          isSmpp ? "text-emerald-700" : "text-slate-400"
                        }`}
                      >
                        {c.smppStatus}
                      </span>
                    </div>
                  </div>

                  {/* HTTP Webhook */}
                  <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-cyan-700" />
                        <strong className="text-cyan-800 font-sans">
                          HTTP Webhook Callback
                        </strong>
                      </div>
                      <span className="text-slate-400 font-mono text-[10px]">
                        REST JSON POST ({c.webhookSigningAlgorithm})
                      </span>
                    </div>
                    <p
                      className="text-slate-600 text-[11px] truncate font-mono bg-white px-2 py-1 rounded border border-slate-200"
                      title={c.webhookUrl || "No webhook URL configured"}
                    >
                      Target: {c.webhookUrl || "No webhook configured"}
                    </p>
                    <div className="pt-1 border-t border-slate-200/60 flex items-center justify-between">
                      <span className="text-slate-500 font-sans text-[10px]">Signing Secret:</span>
                      <span
                        className={`font-bold font-mono text-[11px] ${
                          hasWebhook ? "text-blue-700" : "text-slate-400"
                        }`}
                      >
                        {hasWebhook ? "Configured & Active" : "Unset"}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
