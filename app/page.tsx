"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Users,
  Radio,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Zap,
  DollarSign,
  TrendingUp,
  Activity,
  ArrowUpRight,
  Server,
  Layers,
  RefreshCw,
  Info,
} from "lucide-react";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { SmsMessage } from "@/types";
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { dashboardApi, DashboardSummaryData } from "@/lib/api-client";
import { toast } from "sonner";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  const fetchDashboard = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await dashboardApi.getSummary();
      if (res.success && res.data) {
        setData(res.data);
        setError(null);
      } else {
        setError(res.message || "Failed to load dashboard summary");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to connect to backend service");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    const interval = setInterval(() => {
      fetchDashboard(true);
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchDashboard]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard(true);
    toast.success("Dashboard Telemetry Refreshed", {
      description: "Live switching metrics synchronized from PostgreSQL database.",
    });
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
        <p className="text-sm font-mono text-slate-500">Loading NOC operational telemetry, please wait...</p>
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
          <h2 className="text-base font-bold text-slate-900">Dashboard Unavailable</h2>
          <p className="text-xs text-slate-500 font-mono mt-1">{error}</p>
        </div>
        <Button onClick={() => fetchDashboard()} variant="dark" size="sm">
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Retry Connection
        </Button>
      </div>
    );
  }

  const kpi = data?.kpi || {
    activeCustomersCount: 0,
    totalCustomersCount: 0,
    smppSessionsCount: 0,
    totalSmppAccountsCount: 0,
    activeHttpAccountsCount: 0,
    totalHttpAccountsCount: 0,
    totalTps: 0,
    deliverySuccessRate: 100.0,
    totalSmsToday: 0,
    deliveredToday: 0,
    failedToday: 0,
    grossRevenueToday: 0,
    supplierCostToday: 0,
    grossProfitToday: 0,
    primarySupplierBalance: 0,
    primarySupplierName: "Upstream Provider",
    totalLifetimeMessages: 0,
  };

  const hourlyData = data?.hourlyTraffic || [];
  const protocolData = data?.protocolDistribution || [];
  const supplierData = data?.supplierDistribution || [];
  const suppliers = data?.suppliers || [];
  const recentMessages = data?.recentMessages || [];
  const systemEvents = data?.systemEvents || [];

  const marginRate =
    kpi.grossRevenueToday > 0
      ? ((kpi.grossProfitToday / kpi.grossRevenueToday) * 100).toFixed(1)
      : "0.0";

  const failureRate =
    kpi.totalSmsToday > 0
      ? ((kpi.failedToday / kpi.totalSmsToday) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Network Operations Center (NOC) Dashboard
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              Super Admin Control
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Enterprise wholesale SMS switching, SMPP binds, HTTP ingress & Nepal provider termination
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleManualRefresh}
            disabled={refreshing}
            variant="outline"
            size="sm"
            title="Refresh telemetry now"
          >
            <RefreshCw className={cn("w-3.5 h-3.5 mr-1 text-slate-600", refreshing && "animate-spin")} />
            <span>Sync</span>
          </Button>

          <Button asChild size="sm">
            <Link href="/switching">
              <Radio className="w-3.5 h-3.5" />
              <span>Switching Engine Console</span>
            </Link>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/traffic">
              <span>Live Traffic</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* 1. Main KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="Active Customers"
          value={kpi.activeCustomersCount}
          subtitle={`${kpi.totalCustomersCount} Total Wholesale`}
          icon={Users}
          highlightColor="blue"
        />
        <StatCard
          title="SMPP Sessions"
          value={kpi.smppSessionsCount}
          subtitle="Port 2775 Active Binds"
          icon={Radio}
          badge={`${kpi.smppSessionsCount} Bound`}
          highlightColor="emerald"
        />
        <StatCard
          title="Active HTTP API"
          value={kpi.activeHttpAccountsCount}
          subtitle={`${kpi.totalHttpAccountsCount} Total Keys`}
          icon={KeyRound}
          highlightColor="blue"
        />
        <StatCard
          title="Current System TPS"
          value={`${kpi.totalTps} msg/s`}
          subtitle="Real-time Throughput"
          icon={Zap}
          highlightColor="amber"
        />
        <StatCard
          title="Delivery Success"
          value={`${kpi.deliverySuccessRate.toFixed(1)}%`}
          subtitle="Target: >= 98.5%"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Gross Margin"
          value={formatCurrency(kpi.grossProfitToday)}
          subtitle={`${marginRate}% Margin Rate`}
          icon={TrendingUp}
          highlightColor="purple"
        />
      </div>

      {/* Second Row KPIs: Traffic & Commercial Volume */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="SMS Today"
          value={formatNumber(kpi.totalSmsToday)}
          subtitle="Total Wholesale Ingress"
          icon={Layers}
          highlightColor="blue"
        />
        <StatCard
          title="SMS Delivered"
          value={formatNumber(kpi.deliveredToday)}
          subtitle="DLR DELIVRD Acked"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="SMS Failed / Undeliv"
          value={formatNumber(kpi.failedToday)}
          subtitle={`${failureRate}% Failure Rate`}
          icon={AlertTriangle}
          highlightColor="rose"
        />
        <StatCard
          title="Gross Revenue Today"
          value={formatCurrency(kpi.grossRevenueToday)}
          subtitle="Client Billing Value"
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="Supplier Cost Today"
          value={formatCurrency(kpi.supplierCostToday)}
          subtitle="Termination Transit Cost"
          icon={DollarSign}
          highlightColor="amber"
        />
        <StatCard
          title="Primary Supplier Balance"
          value={formatCurrency(kpi.primarySupplierBalance)}
          subtitle={kpi.primarySupplierName}
          icon={Server}
          badge="Healthy"
          highlightColor="emerald"
        />
      </div>

      {/* 2. Charts Section: Live Traffic Stream & Protocols */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main Live Traffic Chart (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                24-Hour Wholesale Traffic Volume & Delivery
              </h2>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                Aggregated Ingress vs. Delivered vs. Failed SMS (Live Database Intervals)
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-blue-700">
                <span className="w-2.5 h-2.5 bg-blue-600 rounded-xs"></span>{" "}
                Ingress
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-xs"></span>{" "}
                Delivered
              </span>
              <span className="flex items-center gap-1.5 text-rose-700">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-xs"></span>{" "}
                Failed
              </span>
            </div>
          </div>

          <div className="h-64 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={hourlyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorIngress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorDeliv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f1f5f9"
                  vertical={false}
                />
                <XAxis
                  dataKey="time"
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#64748b" }}
                  axisLine={{ stroke: "#e2e8f0" }}
                  tickFormatter={(val) => (val >= 1000 ? `${val / 1000}k` : `${val}`)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    border: "none",
                    borderRadius: "6px",
                    color: "#fff",
                    fontSize: "11px",
                    fontFamily: "monospace",
                  }}
                  formatter={(val: any) => [formatNumber(Number(val) || 0), ""]}
                />
                <Area
                  type="monotone"
                  dataKey="incoming"
                  stroke="#2563EB"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorIngress)"
                  name="Incoming SMS"
                />
                <Area
                  type="monotone"
                  dataKey="delivered"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorDeliv)"
                  name="Delivered SMS"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Traffic Ingress Protocol & Supplier Share (1 col) */}
        <Card className="p-4 flex flex-col justify-between">
          <div>
            <h2 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
              Protocol & Supplier Distribution
            </h2>
            <p className="text-[11px] text-slate-400 font-mono mt-0.5">
              SMPP vs HTTP Ingress & Upstream Breakdown
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 my-2">
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={protocolData}
                    innerRadius={32}
                    outerRadius={50}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {protocolData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "none",
                      borderRadius: "4px",
                      color: "#fff",
                      fontSize: "10px",
                    }}
                    formatter={(val: any) => [`${val}%`, ""]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center font-mono text-[10px] text-slate-600">
                Ingress Protocol
              </div>
            </div>

            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={supplierData}
                    innerRadius={32}
                    outerRadius={50}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {supplierData.map((entry, index) => (
                      <Cell key={`cell-sup-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      border: "none",
                      borderRadius: "4px",
                      color: "#fff",
                      fontSize: "10px",
                    }}
                    formatter={(val: any) => [`${val}%`, ""]}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center font-mono text-[10px] text-slate-600">
                Supplier Share
              </div>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 font-mono text-[11px]">
            {protocolData.map((p, i) => (
              <div key={i} className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: p.color }}
                  ></span>
                  {p.name}
                </span>
                <span className="font-bold text-slate-800">
                  {p.value}% ({p.count})
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* 3. Upstream Supplier Health Matrix */}
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Server className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
              Upstream Supplier Connectivity & Health
            </h2>
          </div>
          <Link
            href="/suppliers"
            className="text-xs font-mono text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Manage Suppliers &rarr;
          </Link>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left">
            <TableHeader className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Supplier Name & ID</TableHead>
                <TableHead className="py-2.5 px-3">Protocol & Target</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3">Latency</TableHead>
                <TableHead className="py-2.5 px-3">Current TPS</TableHead>
                <TableHead className="py-2.5 px-3">Daily SMS</TableHead>
                <TableHead className="py-2.5 px-3">Delivery %</TableHead>
                <TableHead className="py-2.5 px-3">Balance</TableHead>
                <TableHead className="py-2.5 px-3">Cost / SMS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
              {suppliers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-6 text-center text-slate-500">
                    No upstream suppliers configured.
                  </TableCell>
                </TableRow>
              ) : (
                suppliers.map((sup) => (
                  <TableRow key={sup.id} className="hover:bg-slate-50/80 transition">
                    <TableCell className="py-2.5 px-3 font-sans">
                      <Link
                        href={`/suppliers/${sup.id}`}
                        className="font-bold text-blue-600 hover:underline"
                      >
                        {sup.name}
                      </Link>
                      <span className="block font-mono text-[10px] text-slate-400">
                        {sup.id} ({sup.country})
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="font-semibold text-slate-800">
                        {sup.protocol}
                      </span>
                      <span
                        className="block text-[10px] text-slate-400 truncate max-w-[200px]"
                        title={sup.endpoint}
                      >
                        {sup.endpoint}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={sup.connectionStatus} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700 font-semibold">
                      {sup.latencyMs} ms
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-900 font-bold">
                      {sup.currentTps} TPS
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">
                      {formatNumber(sup.dailyTraffic)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-emerald-600 font-bold">
                      {sup.deliverySuccessRate.toFixed(1)}%
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                      {formatCurrency(sup.balance)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600">
                      ${sup.costPerSms.toFixed(4)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 4. Bottom Grid: Real-Time SMS Stream & System Events */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Real-time Switching Message Stream (2 cols) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
                Live Wholesale Message Ingress & ID Mapping
              </h2>
            </div>
            <Link
              href="/traffic"
              className="text-xs font-mono text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              Full Traffic Console &rarr;
            </Link>
          </div>

          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left">
              <TableHeader className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2 px-3">Internal ID</TableHead>
                  <TableHead className="py-2 px-3">Customer / Protocol</TableHead>
                  <TableHead className="py-2 px-3">Destination</TableHead>
                  <TableHead className="py-2 px-3">Upstream Supplier & MsgID</TableHead>
                  <TableHead className="py-2 px-3">Status</TableHead>
                  <TableHead className="py-2 px-3 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
                {recentMessages.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="py-6 text-center text-slate-500">
                      No customer messages in database.
                    </TableCell>
                  </TableRow>
                ) : (
                  recentMessages.slice(0, 7).map((msg) => (
                    <TableRow
                      key={msg.internalMessageId}
                      className="hover:bg-blue-50/40 transition"
                    >
                      <TableCell className="py-2 px-3">
                        <span className="font-bold text-blue-600">
                          {msg.internalMessageId}
                        </span>
                        <span className="block text-[10px] text-slate-400">
                          {msg.submissionTime.slice(11, 19)}
                        </span>
                      </TableCell>
                      <TableCell className="py-2 px-3">
                        <span className="font-sans font-semibold text-slate-800 truncate block max-w-[140px]">
                          {msg.customerName}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {msg.connectionType} &bull; {msg.senderId}
                        </span>
                      </TableCell>
                      <TableCell className="py-2 px-3">
                        <span className="font-bold text-slate-800">
                          {msg.destinationNumber}
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          {msg.operator}
                        </span>
                      </TableCell>
                      <TableCell className="py-2 px-3">
                        <span className="text-slate-800 font-medium">
                          {msg.supplierName}
                        </span>
                        <span className="block text-[10px] text-blue-600 font-bold">
                          {msg.supplierMessageId}
                        </span>
                      </TableCell>
                      <TableCell className="py-2 px-3">
                        <StatusBadge status={msg.deliveryStatus} />
                      </TableCell>
                      <TableCell className="py-2 px-3 text-right">
                        <Button
                          onClick={() => setSelectedMessage(msg)}
                          variant="ghost-primary"
                          size="xs"
                        >
                          Inspect
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Live System Events (1 col) */}
        <Card className="overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" />
              <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
                System Operations Events
              </h2>
            </div>
            <Link
              href="/system-events"
              className="text-xs font-mono text-blue-600 hover:text-blue-700"
            >
              All Events &rarr;
            </Link>
          </div>

          <div className="p-3 divide-y divide-slate-100 overflow-y-auto navy-scroll flex-1 max-h-[380px]">
            {systemEvents.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500 font-mono">
                No system operations events logged yet.
              </div>
            ) : (
              systemEvents.slice(0, 6).map((evt) => (
                <div key={evt.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                    <span
                      className={`font-semibold px-1.5 py-0.2 rounded text-[10px] ${
                        evt.category === "SMPP"
                          ? "bg-blue-100 text-blue-800"
                          : evt.category === "Routing"
                            ? "bg-indigo-100 text-indigo-800"
                            : evt.category === "Supplier"
                              ? "bg-amber-100 text-amber-800"
                              : evt.category === "Security"
                                ? "bg-rose-100 text-rose-800"
                                : evt.category === "Billing"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {evt.category}
                    </span>
                    <span className="text-slate-400 text-[10px]">
                      {evt.timestamp.slice(11, 19)}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-800 leading-tight">
                    {evt.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                    {evt.description}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
