"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Network,
  Globe,
  Radio,
  Server,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Cpu,
  HardDrive,
  Database,
  ShieldCheck,
  Zap,
  Layers,
  Building2,
  ArrowRightLeft,
  ExternalLink,
  Sliders,
  Hash,
  Loader2,
} from "lucide-react";
import {
  networkOverviewApi,
  NetworkOverviewData,
} from "@/lib/api-client";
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
import { toast } from "sonner";

export default function NetworkOverviewPage() {
  const [data, setData] = useState<NetworkOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [activeTab, setActiveTab] = useState<"topology" | "ingress" | "hub" | "egress" | "peering">("topology");

  // Fetch live network topology data from backend
  const fetchTopology = useCallback(async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const res = await networkOverviewApi.getTopology();
      if (res.data) {
        setData(res.data);
        if (isManual) {
          toast.success("Carrier network topology refreshed");
        }
      }
    } catch (err: any) {
      console.error("Failed to load network topology:", err);
      toast.error(err?.message || "Failed to load network topology from server");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTopology();
  }, [fetchTopology]);

  // Auto-refresh interval (every 10 seconds if enabled)
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchTopology(false);
    }, 10000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchTopology]);

  const formatUptime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hrs = Math.floor((seconds % 86400) / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (days > 0) return `${days}d ${hrs}h ${mins}m`;
    if (hrs > 0) return `${hrs}h ${mins}m ${secs}s`;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Header & Top NOC Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight font-sans">
              Global Carrier Network & Peering Topology
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
              SWITCHING NOC CORE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            End-to-end peering architecture: Downstream Ingress &rarr; WebstudioSMS Central Switching Hub &rarr; Upstream Carriers & SMSCs
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto Refresh Toggle */}
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer mr-2 select-none">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-3.5 h-3.5"
            />
            <span>Auto-refresh (10s)</span>
          </label>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchTopology(true)}
            disabled={refreshing}
            className="text-xs text-slate-600 h-9"
          >
            {refreshing ? (
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            )}
            Refresh
          </Button>
        </div>
      </div>

      {/* Database Connection Status Banner */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <div
            className={`w-2 h-2 rounded-full shrink-0 ${
              data?.hub.databaseStatus === "UP" ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
            }`}
          />
          <span className="font-semibold text-slate-800">
            Carrier Switching Fabric & Database State:
          </span>
          <span className="text-slate-500 hidden sm:inline">
            AWS RDS PostgreSQL ({data?.hub.dbLatencyMs ?? 0}ms query latency) • Switching Daemon Active • LCR Engine Active
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 text-emerald-700 font-bold flex items-center gap-1">
            <Database className="w-3 h-3 text-emerald-600" />
            POSTGRESQL {data?.hub.databaseStatus || "UP"}
          </span>
          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700">
            UPTIME: {data ? formatUptime(data.hub.uptimeSeconds) : "—"}
          </span>
        </div>
      </div>

      {/* 6 Executive KPI Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="Downstream Clients"
          value={data?.summary.totalCustomers ?? 0}
          icon={Radio}
          subtitle={`${data?.summary.activeCustomers ?? 0} active wholesale accounts`}
          highlightColor="blue"
        />
        <StatCard
          title="Ingress Listeners"
          value={data?.hub.ingressInterfaces.length ?? 3}
          icon={Server}
          subtitle="SMPP :2775 & REST :443"
          highlightColor="cyan"
        />
        <StatCard
          title="Switching Core Hub"
          value={data?.hub.coreStatus || "ONLINE"}
          icon={CheckCircle2}
          subtitle={`DB ${data?.hub.databaseStatus || "UP"} • ${data?.hub.dbLatencyMs || 0}ms`}
          highlightColor="emerald"
        />
        <StatCard
          title="Active Routing Paths"
          value={data?.summary.totalRoutes ?? 0}
          icon={Sliders}
          subtitle={`${data?.summary.activeRoutes ?? 0} prefix routes active`}
          highlightColor="purple"
        />
        <StatCard
          title="Upstream Carriers"
          value={data?.summary.totalSuppliers ?? 0}
          icon={Globe}
          subtitle={`${data?.summary.activeSuppliers ?? 0} verified SMSCs`}
          highlightColor="amber"
        />
        <StatCard
          title="Peering Interconnects"
          value={(data?.summary.totalCustomers ?? 0) + (data?.summary.totalSuppliers ?? 0)}
          icon={Network}
          subtitle="End-to-end peering nodes"
          highlightColor="rose"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveTab("topology")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "topology"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          Carrier Peering Topology Flow
        </button>

        <button
          onClick={() => setActiveTab("ingress")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "ingress"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          Downstream Ingress Nodes ({data?.downstreamNodes.length ?? 0})
        </button>

        <button
          onClick={() => setActiveTab("hub")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "hub"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          WebstudioSMS Central Switching Hub
        </button>

        <button
          onClick={() => setActiveTab("egress")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "egress"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          Upstream Carrier SMSCs ({data?.upstreamNodes.length ?? 0})
        </button>

        <button
          onClick={() => setActiveTab("peering")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "peering"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Peering Route Matrix & LCR ({data?.peeringRoutes.length ?? 0})
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: 3-TIER CARRIER PEERING TOPOLOGY FLOW                              */}
      {/* ========================================================================= */}
      {activeTab === "topology" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* TIER 1: DOWNSTREAM INGRESS CLIENTS */}
            <Card className="p-4 space-y-3 font-mono text-xs flex flex-col justify-between border-slate-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900 text-sm font-sans flex items-center gap-1.5">
                    <Radio className="w-4 h-4 text-blue-600" />
                    Downstream Ingress Clients
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">
                    {data?.downstreamNodes.length ?? 0} Ingress Nodes
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                  Wholesale clients and web platforms submitting traffic to WebstudioSMS via SMPP TCP connections or HTTPS REST API.
                </p>

                {/* Node Cards */}
                <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                  {loading ? (
                    <div className="p-6 text-center text-slate-400">Loading ingress nodes...</div>
                  ) : !data?.downstreamNodes || data.downstreamNodes.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 font-sans text-xs">
                      No customer accounts enrolled yet. Add a customer in Customer Management.
                    </div>
                  ) : (
                    data.downstreamNodes.map((c) => (
                      <div
                        key={c.id}
                        className="p-3 bg-white rounded-lg border border-slate-200 hover:border-blue-300 transition-colors shadow-sm space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 font-sans text-xs">
                            {c.companyName || c.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                              c.accountStatus === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {c.accountStatus}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-400 font-mono">
                          Code: <strong className="text-slate-700">{c.code}</strong> • Country:{" "}
                          <strong className="text-slate-700">{c.country}</strong>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                          <span>
                            Interface: <strong className="text-blue-700">{c.connectionType}</strong>
                          </span>
                          <span>
                            TPS Cap: <strong className="text-slate-800">{c.maximumTps} TPS</strong>
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                          <span>SMPP: {c.smppAccountsCount} accounts</span>
                          <span>IPs: {c.whitelistedIpsCount} allowed</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-right">
                <Link
                  href="/customers"
                  className="text-xs text-blue-600 hover:text-blue-700 font-sans inline-flex items-center gap-1 font-semibold"
                >
                  Manage Ingress Clients <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>

            {/* TIER 2: WEBSTUDIOSMS CENTRAL SWITCHING HUB */}
            <div className="bg-slate-900 text-slate-200 rounded-lg p-5 shadow-md flex flex-col justify-between font-mono text-xs border border-slate-800">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <span className="font-bold text-white text-sm font-sans flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-cyan-400" />
                    WebstudioSMS Central Switching Core
                  </span>
                  <span className="text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {data?.hub.coreStatus || "CORE ONLINE"}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  High-throughput telecommunication switching node performing protocol conversion, routing resolution, rate calculation, and carrier normalization.
                </div>

                {/* Subsystem Telemetry Boxes */}
                <div className="space-y-2.5 text-[11px]">
                  <div className="p-3 bg-slate-950 rounded border border-slate-800 space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                      INGRESS NETWORK INTERFACES
                    </span>
                    <div className="text-slate-200 font-mono text-xs">
                      Port 2775 (SMPP v3.4) • Port 443 (REST API)
                    </div>
                    <span className="text-[10px] text-cyan-400 block">
                      TCP Listeners Bound & Ready
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950 rounded border border-slate-800 space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                      ROUTING & SWITCHING ENGINES
                    </span>
                    <div className="text-cyan-400 font-sans font-semibold">
                      Least Cost Routing (LCR) & Sender ID Governance
                    </div>
                    <span className="text-[10px] text-slate-400 block">
                      {data?.summary.totalRoutes ?? 0} Carrier Routes • {data?.summary.totalPolicies ?? 0} Rotation Policies
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950 rounded border border-slate-800 space-y-1">
                    <span className="text-slate-400 block text-[10px] uppercase font-bold tracking-wider">
                      DATABASE & TELEMETRY
                    </span>
                    <div className="flex items-center justify-between text-slate-200 font-mono">
                      <span>AWS RDS PostgreSQL:</span>
                      <strong className="text-emerald-400">{data?.hub.databaseStatus || "UP"}</strong>
                    </div>
                    <div className="flex items-center justify-between text-slate-400 text-[10px] font-mono">
                      <span>Query Latency: {data?.hub.dbLatencyMs || 0}ms</span>
                      <span>Memory RSS: {data?.hub.processMemory.rssMb || 0} MB</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 text-center text-slate-400 text-[10px] font-sans">
                Kathmandu Primary NOC Node & Singapore Transit Exchange
              </div>
            </div>

            {/* TIER 3: UPSTREAM CARRIER EGRESS SMSCS */}
            <Card className="p-4 space-y-3 font-mono text-xs flex flex-col justify-between border-slate-200">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900 text-sm font-sans flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-emerald-600" />
                    Upstream Carriers & SMSCs
                  </span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">
                    {data?.upstreamNodes.length ?? 0} SMSC Gateways
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 font-sans leading-relaxed">
                  Tier-1 mobile network operators and aggregators terminating SMS packets across international destinations.
                </p>

                {/* Carrier Node Cards */}
                <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
                  {loading ? (
                    <div className="p-6 text-center text-slate-400">Loading upstream gateways...</div>
                  ) : !data?.upstreamNodes || data.upstreamNodes.length === 0 ? (
                    <div className="p-6 text-center text-slate-400 font-sans text-xs">
                      No upstream suppliers configured.
                    </div>
                  ) : (
                    data.upstreamNodes.map((s) => (
                      <div
                        key={s.id}
                        className="p-3 bg-white rounded-lg border border-slate-200 hover:border-emerald-300 transition-colors shadow-sm space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 font-sans text-xs">
                            {s.name}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                              s.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {s.status}
                          </span>
                        </div>

                        <div className="text-[10px] text-slate-400 font-mono">
                          Code: <strong className="text-slate-700">{s.code}</strong> • Protocol:{" "}
                          <strong className="text-emerald-700">{s.protocol}</strong>
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500">
                          <span>
                            Latency: <strong className="text-emerald-700">{s.latencyMs}ms</strong>
                          </span>
                          <span>
                            DLR Rate: <strong className="text-slate-800">{s.deliverySuccessRate}%</strong>
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                          <span>Routes: {s.routesCount} prefixes</span>
                          <span>Cap: {s.tpsLimit} TPS</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-right">
                <Link
                  href="/suppliers"
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-sans inline-flex items-center gap-1 font-semibold"
                >
                  Manage Carrier SMSCs <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: DOWNSTREAM INGRESS NODES MATRIX                                    */}
      {/* ========================================================================= */}
      {activeTab === "ingress" && (
        <Card className="overflow-hidden border-slate-200">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Downstream Wholesale Ingress Accounts & Access Permissions
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Detailed configuration for all authorized wholesale client nodes submitting traffic to WebstudioSMS.
              </p>
            </div>
            <Link href="/customers">
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                View Customers
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-100/70 border-b border-slate-200 text-xs">
                <TableRow>
                  <TableHead className="font-semibold text-slate-700">Client Code & Name</TableHead>
                  <TableHead className="font-semibold text-slate-700">Country / Market</TableHead>
                  <TableHead className="font-semibold text-slate-700">Interface Protocol</TableHead>
                  <TableHead className="font-semibold text-slate-700">Account Status</TableHead>
                  <TableHead className="font-semibold text-slate-700">TPS Limit</TableHead>
                  <TableHead className="font-semibold text-slate-700">SMPP Accounts</TableHead>
                  <TableHead className="font-semibold text-slate-700">Allowed IPs</TableHead>
                  <TableHead className="font-semibold text-slate-700">Total Traffic</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs font-mono">
                {!data?.downstreamNodes || data.downstreamNodes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-28 text-center text-slate-400 font-sans">
                      No downstream customer nodes enrolled.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.downstreamNodes.map((c) => (
                    <TableRow key={c.id} className="hover:bg-slate-50">
                      <TableCell className="font-sans">
                        <div className="font-semibold text-slate-900">{c.companyName || c.name}</div>
                        <div className="text-[10px] font-mono text-slate-400">{c.code}</div>
                      </TableCell>
                      <TableCell className="font-sans">
                        <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 text-[11px]">
                          {c.country}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 text-[10px]">
                          {c.connectionType}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.accountStatus === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {c.accountStatus}
                        </span>
                      </TableCell>
                      <TableCell className="font-bold text-slate-800">{c.maximumTps} TPS</TableCell>
                      <TableCell>{c.smppAccountsCount} binds</TableCell>
                      <TableCell>{c.whitelistedIpsCount} CIDRs</TableCell>
                      <TableCell className="text-slate-700">{c.messagesCount} msgs</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: WEBSTUDIOSMS CENTRAL SWITCHING HUB & DAEMONS                             */}
      {/* ========================================================================= */}
      {activeTab === "hub" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Listening Interfaces */}
            <Card className="p-4 space-y-3 border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Radio className="w-4 h-4 text-blue-600" />
                Ingress Network Socket Listeners
              </h3>
              <p className="text-xs text-slate-500">
                Network ports actively bound on WebstudioSMS switching core host.
              </p>

              <div className="space-y-2.5 pt-1">
                {data?.hub.ingressInterfaces.map((iface) => (
                  <div
                    key={iface.port}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{iface.name}</span>
                        <span className="font-mono text-[10px] text-blue-700 bg-blue-50 px-2 py-0.2 rounded border border-blue-200">
                          Port {iface.port}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{iface.description}</p>
                      <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                        Binding: {iface.binding}
                      </span>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 shrink-0">
                      {iface.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Active Routing Engines */}
            <Card className="p-4 space-y-3 border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-600" />
                Active Switching & Governance Engines
              </h3>
              <p className="text-xs text-slate-500">
                Internal switching pipelines and policy execution modules.
              </p>

              <div className="space-y-2.5 pt-1">
                {data?.hub.activeEngines.map((engine) => (
                  <div
                    key={engine.code}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-start justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 flex items-center gap-2">
                        <span>{engine.name}</span>
                        <span className="font-mono text-[10px] text-purple-700 bg-purple-50 px-2 py-0.2 rounded border border-purple-200">
                          {engine.code}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">{engine.description}</p>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 shrink-0">
                      {engine.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Infrastructure Metrics */}
          <Card className="p-4 space-y-3 border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Server className="w-4 h-4 text-slate-700" />
              Runtime Telemetry & Memory Footprint
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs font-mono pt-1">
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-400 block text-[10px]">NODE.JS RUNTIME</span>
                <strong className="text-slate-900 text-sm">{data?.hub.nodeVersion || "v22"}</strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-400 block text-[10px]">PROCESS RSS MEMORY</span>
                <strong className="text-slate-900 text-sm">{data?.hub.processMemory.rssMb || 0} MB</strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-400 block text-[10px]">HEAP CONSUMPTION</span>
                <strong className="text-slate-900 text-sm">
                  {data?.hub.processMemory.heapUsedMb || 0} / {data?.hub.processMemory.heapTotalMb || 0} MB
                </strong>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-400 block text-[10px]">SYSTEM UPTIME</span>
                <strong className="text-emerald-700 text-sm">
                  {data ? formatUptime(data.hub.uptimeSeconds) : "—"}
                </strong>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: UPSTREAM CARRIER EGRESS SMSCS                                      */}
      {/* ========================================================================= */}
      {activeTab === "egress" && (
        <Card className="overflow-hidden border-slate-200">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Upstream Carrier SMSCs & Termination Endpoints
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Upstream mobile operators and direct SMS aggregators connected for international message delivery.
              </p>
            </div>
            <Link href="/suppliers">
              <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                Manage Suppliers
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-100/70 border-b border-slate-200 text-xs">
                <TableRow>
                  <TableHead className="font-semibold text-slate-700">Carrier Gateway</TableHead>
                  <TableHead className="font-semibold text-slate-700">Carrier Code</TableHead>
                  <TableHead className="font-semibold text-slate-700">Protocol</TableHead>
                  <TableHead className="font-semibold text-slate-700">Operational Status</TableHead>
                  <TableHead className="font-semibold text-slate-700">Connection State</TableHead>
                  <TableHead className="font-semibold text-slate-700">Latency</TableHead>
                  <TableHead className="font-semibold text-slate-700">TPS Cap</TableHead>
                  <TableHead className="font-semibold text-slate-700">DLR Success Rate</TableHead>
                  <TableHead className="font-semibold text-slate-700">Active Routes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs font-mono">
                {!data?.upstreamNodes || data.upstreamNodes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-28 text-center text-slate-400 font-sans">
                      No upstream carriers registered.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.upstreamNodes.map((s) => (
                    <TableRow key={s.id} className="hover:bg-slate-50">
                      <TableCell className="font-sans">
                        <div className="font-semibold text-slate-900">{s.name}</div>
                        <div className="text-[10px] text-slate-400">{s.country}</div>
                      </TableCell>
                      <TableCell className="text-slate-700 font-bold">{s.code}</TableCell>
                      <TableCell>
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                          {s.protocol}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            s.status === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {s.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                            s.connectionStatus === "CONNECTED"
                              ? "text-emerald-700 font-bold"
                              : "text-amber-700"
                          }`}
                        >
                          {s.connectionStatus}
                        </span>
                      </TableCell>
                      <TableCell className="font-bold text-emerald-700">{s.latencyMs}ms</TableCell>
                      <TableCell className="text-slate-800">{s.tpsLimit} TPS</TableCell>
                      <TableCell className="font-bold text-slate-900">{s.deliverySuccessRate}%</TableCell>
                      <TableCell className="text-blue-600 font-bold">{s.routesCount} prefixes</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: PEERING ROUTE MATRIX & LCR                                        */}
      {/* ========================================================================= */}
      {activeTab === "peering" && (
        <Card className="overflow-hidden border-slate-200">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-600" />
                Interconnect Peering & Least Cost Routing (LCR) Matrix
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Active destination routing rules mapping customer traffic prefixes to optimum carrier termination gateways.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-100/70 border-b border-slate-200 text-xs">
                <TableRow>
                  <TableHead className="font-semibold text-slate-700">Destination Prefix</TableHead>
                  <TableHead className="font-semibold text-slate-700">Country / Region</TableHead>
                  <TableHead className="font-semibold text-slate-700">Route Name & Code</TableHead>
                  <TableHead className="font-semibold text-slate-700">Upstream Carrier</TableHead>
                  <TableHead className="font-semibold text-slate-700">Protocol</TableHead>
                  <TableHead className="font-semibold text-slate-700">Priority</TableHead>
                  <TableHead className="font-semibold text-slate-700">Weight</TableHead>
                  <TableHead className="font-semibold text-slate-700">Cost / SMS</TableHead>
                  <TableHead className="font-semibold text-slate-700">Route Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="text-xs font-mono">
                {!data?.peeringRoutes || data.peeringRoutes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="h-28 text-center text-slate-400 font-sans">
                      No active peering routes found in routing table.
                    </TableCell>
                  </TableRow>
                ) : (
                  data.peeringRoutes.map((r) => (
                    <TableRow key={r.id} className="hover:bg-slate-50">
                      <TableCell className="font-bold text-blue-700">+{r.prefix}</TableCell>
                      <TableCell className="font-sans text-slate-800 font-semibold">
                        {r.destinationName}
                      </TableCell>
                      <TableCell>
                        <div className="font-sans text-slate-900">{r.routeName}</div>
                        <div className="text-[10px] text-slate-400">{r.routeCode}</div>
                      </TableCell>
                      <TableCell className="font-sans">
                        <span className="font-semibold text-slate-800">{r.supplierName}</span>
                        <span className="text-[10px] font-mono text-slate-400 block">{r.supplierCode}</span>
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                          {r.protocol}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 font-bold text-[10px]">
                          P{r.priority}
                        </span>
                      </TableCell>
                      <TableCell>{r.weight}%</TableCell>
                      <TableCell className="font-bold text-slate-900">${r.costPerSms.toFixed(4)}</TableCell>
                      <TableCell>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {r.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}
