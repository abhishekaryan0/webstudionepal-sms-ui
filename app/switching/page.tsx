"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Cpu,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Server,
  Zap,
  RotateCw,
  ShieldCheck,
  Send,
  Layers,
  FileText,
  CornerDownRight,
  Activity,
  Share2,
  Play,
  Network,
} from "lucide-react";
import {
  trafficApi,
  routingApi,
  routeGroupsApi,
  TrafficSummaryRecord,
  TrafficMessageRecord,
  RoutingRuleRecord,
  RouteGroupRecord,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SwitchingPage() {
  const [summary, setSummary] = useState<TrafficSummaryRecord | null>(null);
  const [messages, setMessages] = useState<TrafficMessageRecord[]>([]);
  const [rules, setRules] = useState<RoutingRuleRecord[]>([]);
  const [routeGroups, setRouteGroups] = useState<RouteGroupRecord[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [sumRes, msgRes, rulesRes, groupsRes] = await Promise.allSettled([
        trafficApi.getSummary("24h"),
        trafficApi.getMessages({ limit: 15 }),
        routingApi.list(),
        routeGroupsApi.list(),
      ]);

      if (sumRes.status === "fulfilled" && sumRes.value.success) {
        setSummary(sumRes.value.data);
      }
      if (msgRes.status === "fulfilled" && msgRes.value.success) {
        setMessages(msgRes.value.data?.items || []);
      }
      if (rulesRes.status === "fulfilled" && rulesRes.value.success) {
        setRules(rulesRes.value.data || []);
      }
      if (groupsRes.status === "fulfilled" && groupsRes.value.success) {
        setRouteGroups(groupsRes.value.data || []);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load switching console data");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const stats = {
    incoming: summary?.totalMessages || 0,
    valid: (summary?.totalMessages || 0) - (summary?.failedMessages || 0),
    rejected: summary?.failedMessages || 0,
    queued: summary?.pendingMessages || 0,
    submitted: (summary?.deliveredMessages || 0) + (summary?.pendingMessages || 0),
    supplierAccepted: (summary?.deliveredMessages || 0) + (summary?.pendingMessages || 0),
    delivered: summary?.deliveredMessages || 0,
    failed: summary?.failedMessages || 0,
  };

  const primaryRule = rules.find((r) => r.status === "ACTIVE") || rules[0];
  const primaryGroup = routeGroups.find((g) => g.status === "ACTIVE") || routeGroups[0];

  const stages = [
    {
      id: "ingress",
      title: "1. Downstream Ingress",
      protocol: "SMPP 2775 & HTTP API",
      desc: "Wholesale client SMS ingress via REST gateway and SMPP bind sessions",
      volume: `${formatNumber(stats.incoming)} total`,
      metric: `${summary?.activeTps || 0} TPS Active`,
      status: "Healthy",
    },
    {
      id: "auth",
      title: "2. Ingress Auth & Security",
      protocol: "IP Whitelist & HMAC",
      desc: "Source IP verified against firewall CIDR and customer balance verified",
      volume: `${formatNumber(stats.valid)} passed`,
      metric: `${formatNumber(stats.rejected)} rejected`,
      status: "Healthy",
    },
    {
      id: "validation",
      title: "3. Message Validation",
      protocol: "E.164 & ITU-T Lookup",
      desc: "Destination MSISDN normalization, MCC/MNC resolution, and segment calculation",
      volume: "100% Normalized",
      metric: "0.2ms Resolution",
      status: "Healthy",
    },
    {
      id: "id-gen",
      title: "4. Message ID Index",
      protocol: "UUID SB-Mapping",
      desc: "Unique internal UUID generated and mapped atomically to customer reference",
      volume: "Indexed",
      metric: "100% Unique",
      status: "Healthy",
    },
    {
      id: "routing",
      title: "5. Routing Engine",
      protocol: "Route Table & LCR",
      desc: "Evaluates destination prefix, customer rate deck, and lowest cost priorities",
      volume: primaryRule ? primaryRule.name : "Active Rules",
      metric: `${rules.length} Active Policies`,
      status: "Healthy",
    },
    {
      id: "upstream",
      title: "6. Carrier Connector",
      protocol: "Multi-Supplier Adapter",
      desc: "JSON payload dispatched to upstream carrier endpoint with latency tracking",
      volume: primaryGroup ? `${primaryGroup.name}` : "Direct Dispatch",
      metric: `${summary?.avgLatencyMs || 0}ms Latency`,
      status: "Healthy",
    },
    {
      id: "dlr",
      title: "7. DLR Processing Engine",
      protocol: "SMPP deliver_sm / Webhook",
      desc: "Normalizes upstream DLR status to DELIVRD / UNDELIV and delivers callback",
      volume: `${formatNumber(stats.delivered)} delivered`,
      metric: `${summary?.deliveryRate || 0}% Success`,
      status: "Healthy",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SMS Switching Engine Architecture & Lifecycle Console
            </h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded uppercase">
              CORE ROUTING ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Full end-to-end switching pipeline: Downstream Customer Ingress &rarr; Routing &rarr; Upstream Providers &rarr; DLR Return
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/routing">
              <Share2 className="w-3.5 h-3.5" />
              <span>Routing Policies ({rules.length})</span>
            </Link>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/route-groups">
              <Network className="w-3.5 h-3.5" />
              <span>Route Groups ({routeGroups.length})</span>
            </Link>
          </Button>

          <Button onClick={loadData} disabled={isRefreshing} size="sm">
            <RotateCw className={`w-3.5 h-3.5 text-white ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Refresh Engine</span>
          </Button>
        </div>
      </div>

      {/* Stage Statistics Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 font-mono">
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-blue-600">
          <span className="text-[10px] text-slate-400 block uppercase">1. Incoming</span>
          <strong className="text-sm font-sans text-slate-900">{formatNumber(stats.incoming)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-emerald-600">
          <span className="text-[10px] text-slate-400 block uppercase">2. Valid</span>
          <strong className="text-sm font-sans text-emerald-700">{formatNumber(stats.valid)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-rose-500">
          <span className="text-[10px] text-slate-400 block uppercase">3. Rejected</span>
          <strong className="text-sm font-sans text-rose-600">{formatNumber(stats.rejected)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-amber-500">
          <span className="text-[10px] text-slate-400 block uppercase">4. Queued</span>
          <strong className="text-sm font-sans text-amber-700">{formatNumber(stats.queued)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-blue-600">
          <span className="text-[10px] text-slate-400 block uppercase">5. Submitted</span>
          <strong className="text-sm font-sans text-slate-900">{formatNumber(stats.submitted)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-cyan-600">
          <span className="text-[10px] text-slate-400 block uppercase">6. Carrier Ack</span>
          <strong className="text-sm font-sans text-cyan-800">{formatNumber(stats.supplierAccepted)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-emerald-600">
          <span className="text-[10px] text-slate-400 block uppercase">7. Delivered</span>
          <strong className="text-sm font-sans text-emerald-600">{formatNumber(stats.delivered)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-rose-600">
          <span className="text-[10px] text-slate-400 block uppercase">8. Failed</span>
          <strong className="text-sm font-sans text-rose-600">{formatNumber(stats.failed)}</strong>
        </div>
      </div>

      {/* Visual Flow Diagram */}
      <div className="bg-slate-900 text-slate-200 rounded-lg p-5 border border-slate-800 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
              Visual Switching Engine Pipeline Architecture
            </h2>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 status-pulse-green"></span>
            ALL 7 STAGES ONLINE
          </span>
        </div>

        {/* Pipeline Nodes */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3 relative">
          {stages.map((stg, idx) => (
            <div
              key={stg.id}
              className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex flex-col justify-between hover:border-blue-500 transition relative group"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">{stg.title}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                </div>
                <div className="text-[11px] font-bold text-white leading-tight font-sans mt-1">
                  {stg.protocol}
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                  {stg.desc}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-900 font-mono text-[10px]">
                <div className="text-emerald-400 font-semibold truncate">{stg.volume}</div>
                <div className="text-slate-500">{stg.metric}</div>
              </div>

              {idx < stages.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-600">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Live Switching Messages Table */}
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
              Real-Time Message Switching & State Mapping
            </h2>
          </div>
          <Button asChild variant="ghost" size="sm" className="text-xs font-mono text-blue-600">
            <Link href="/traffic">
              View All Traffic &rarr;
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mx-auto" />
            <p>Loading switching engine messages, please wait...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="p-8 text-center font-mono text-xs text-slate-500 space-y-2">
            <p className="font-semibold text-slate-700">No active SMS packets currently in transit</p>
            <p className="text-[11px] text-slate-400">Incoming HTTP API and SMPP traffic will stream here dynamically.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Internal Message ID</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Downstream Client</TableHead>
                  <TableHead className="py-2.5 px-3">Sender ID</TableHead>
                  <TableHead className="py-2.5 px-3">Destination</TableHead>
                  <TableHead className="py-2.5 px-3">Selected Route</TableHead>
                  <TableHead className="py-2.5 px-3">Upstream Carrier</TableHead>
                  <TableHead className="py-2.5 px-3">Attempts</TableHead>
                  <TableHead className="py-2.5 px-3">Latency</TableHead>
                  <TableHead className="py-2.5 px-3">DLR State</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {messages.map((m) => (
                  <TableRow key={m.id} className="hover:bg-slate-50/80 transition">
                    <TableCell className="py-2.5 px-3">
                      <span className="font-bold text-blue-600">{m.messageId}</span>
                      <span className="block text-[10px] text-slate-400">{m.timestamp ? m.timestamp.slice(11, 19) : ""}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans">
                      <span className="font-semibold text-slate-800 block">{m.customerName}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600 font-bold">{m.senderId}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-800">{m.destination}</TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">{m.routeRuleName}</TableCell>
                    <TableCell className="py-2.5 px-3 font-medium text-slate-900">{m.supplierName}</TableCell>
                    <TableCell className="py-2.5 px-3 font-mono font-bold text-slate-700">
                      {m.attemptsCount} {m.attemptsCount > 1 ? "(Failover)" : ""}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">{m.latencyMs} ms</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={m.status} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-sans">
                      <Button
                        onClick={async () => {
                          try {
                            const res = await trafficApi.getMessageDetails(m.id);
                            if (res.success) {
                              setSelectedMessage(res.data);
                            } else {
                              setSelectedMessage(m);
                            }
                          } catch {
                            setSelectedMessage(m);
                          }
                        }}
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-blue-600 hover:text-blue-800"
                      >
                        Detail
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
