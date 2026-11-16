"use client";

import { useState } from "react";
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
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatCurrency, formatNumber } from "@/lib/utils";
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

const HOURLY_TRAFFIC_DATA = [
  {
    time: "00:00",
    incoming: 42000,
    delivered: 41600,
    failed: 400,
    smpp: 32000,
    http: 10000,
  },
  {
    time: "02:00",
    incoming: 31000,
    delivered: 30700,
    failed: 300,
    smpp: 24000,
    http: 7000,
  },
  {
    time: "04:00",
    incoming: 22000,
    delivered: 21800,
    failed: 200,
    smpp: 17000,
    http: 5000,
  },
  {
    time: "06:00",
    incoming: 48000,
    delivered: 47400,
    failed: 600,
    smpp: 38000,
    http: 10000,
  },
  {
    time: "08:00",
    incoming: 120000,
    delivered: 118900,
    failed: 1100,
    smpp: 94000,
    http: 26000,
  },
  {
    time: "10:00",
    incoming: 280000,
    delivered: 277200,
    failed: 2800,
    smpp: 224000,
    http: 56000,
  },
  {
    time: "12:00",
    incoming: 340000,
    delivered: 336600,
    failed: 3400,
    smpp: 272000,
    http: 68000,
  },
  {
    time: "14:00",
    incoming: 390000,
    delivered: 386100,
    failed: 3900,
    smpp: 312000,
    http: 78000,
  },
  {
    time: "16:00",
    incoming: 360000,
    delivered: 356400,
    failed: 3600,
    smpp: 288000,
    http: 72000,
  },
  {
    time: "18:00",
    incoming: 310000,
    delivered: 306900,
    failed: 3100,
    smpp: 248000,
    http: 62000,
  },
  {
    time: "20:00",
    incoming: 240000,
    delivered: 237600,
    failed: 2400,
    smpp: 192000,
    http: 48000,
  },
  {
    time: "22:00",
    incoming: 140000,
    delivered: 138600,
    failed: 1400,
    smpp: 112000,
    http: 28000,
  },
];

const PROTOCOL_DATA = [
  { name: "SMPP Protocol (Port 2775)", value: 78, color: "#1D4ED8" },
  { name: "HTTP REST API (v1)", value: 22, color: "#06B6D4" },
];

const SUPPLIER_DISTRIBUTION = [
  { name: "Nepal SMS Provider (HTTP)", value: 55, color: "#2563EB" },
  { name: "Global Route Tier-1 (SMPP)", value: 30, color: "#0D9488" },
  { name: "South Asia Carrier (HTTP)", value: 15, color: "#F59E0B" },
];

export default function DashboardPage() {
  const {
    customers,
    smppSessions,
    httpAccounts,
    suppliers,
    messages,
    systemEvents,
    simulateIncomingTraffic,
  } = useAppData();

  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(
    null,
  );

  // Dynamic calculated KPI stats
  const activeCustomersCount = customers.filter(
    (c) => c.status === "Active",
  ).length;
  const boundSessionsCount = smppSessions.filter(
    (s) => s.status === "Bound",
  ).length;
  const activeHttpCount = httpAccounts.filter(
    (h) => h.status === "Active",
  ).length;
  const totalTps =
    smppSessions.reduce(
      (acc, s) => acc + (s.status === "Bound" ? s.currentTps : 0),
      0,
    ) + 38;

  const totalSmsToday = 2320400;
  const deliveredToday = 2297196;
  const failedToday = 23204;
  const successRate = 99.0;
  const grossRevenue = 33645.8;
  const supplierCost = 22120.4;
  const grossProfit = grossRevenue - supplierCost;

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
            Enterprise wholesale SMS switching, SMPP binds, HTTP ingress & Nepal
            provider termination
          </p>
        </div>

        <div className="flex items-center gap-2">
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
          value={activeCustomersCount}
          subtitle="6 Total Wholesale"
          icon={Users}
          highlightColor="blue"
        />
        <StatCard
          title="SMPP Sessions"
          value={boundSessionsCount}
          subtitle="Port 2775 Active Binds"
          icon={Radio}
          badge={`${boundSessionsCount} Bound`}
          highlightColor="emerald"
        />
        <StatCard
          title="Active HTTP API"
          value={activeHttpCount}
          subtitle="REST Gateway Users"
          icon={KeyRound}
          highlightColor="blue"
        />
        <StatCard
          title="Current System TPS"
          value={`${totalTps} msg/s`}
          subtitle="Real-time Throughput"
          icon={Zap}
          highlightColor="amber"
        />
        <StatCard
          title="Delivery Success"
          value={`${successRate}%`}
          subtitle="Target: >= 98.5%"
          icon={CheckCircle2}
          highlightColor="emerald"
          trend={{ value: "+0.4%", isPositive: true }}
        />
        <StatCard
          title="Gross Margin"
          value={formatCurrency(grossProfit)}
          subtitle="34.25% Margin Rate"
          icon={TrendingUp}
          highlightColor="purple"
        />
      </div>

      {/* Second Row KPIs: Traffic & Commercial Volume */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="SMS Today"
          value={formatNumber(totalSmsToday)}
          subtitle="Total Wholesale Ingress"
          icon={Layers}
          highlightColor="blue"
        />
        <StatCard
          title="SMS Delivered"
          value={formatNumber(deliveredToday)}
          subtitle="DLR DELIVRD Acked"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="SMS Failed / Undeliv"
          value={formatNumber(failedToday)}
          subtitle="1.0% Failure Rate"
          icon={AlertTriangle}
          highlightColor="rose"
        />
        <StatCard
          title="Gross Revenue Today"
          value={formatCurrency(grossRevenue)}
          subtitle="Client Billing Value"
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="Supplier Cost Today"
          value={formatCurrency(supplierCost)}
          subtitle="Nepal & Transit Cost"
          icon={DollarSign}
          highlightColor="amber"
        />
        <StatCard
          title="Nepal Provider Balance"
          value={formatCurrency(suppliers[0]?.balance || 18450)}
          subtitle="HTTP API Upstream"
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
                Aggregated Ingress vs. Delivered vs. Failed SMS (Hourly Packets)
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
                data={HOURLY_TRAFFIC_DATA}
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
                  tickFormatter={(val) => `${val / 1000}k`}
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
                    data={PROTOCOL_DATA}
                    innerRadius={32}
                    outerRadius={50}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {PROTOCOL_DATA.map((entry, index) => (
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
                    data={SUPPLIER_DISTRIBUTION}
                    innerRadius={32}
                    outerRadius={50}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {SUPPLIER_DISTRIBUTION.map((entry, index) => (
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
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                SMPP Server (2775)
              </span>
              <span className="font-bold text-slate-800">78% (2.52M)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600">
                <span className="w-2 h-2 rounded-full bg-cyan-500"></span>
                HTTP REST API
              </span>
              <span className="font-bold text-slate-800">22% (720K)</span>
            </div>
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
                <TableHead className="py-2.5 px-3">
                  Supplier Name & ID
                </TableHead>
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
              {suppliers.map((sup) => (
                <TableRow
                  key={sup.id}
                  className="hover:bg-slate-50/80 transition"
                >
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
              ))}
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
                  <TableHead className="py-2 px-3">
                    Customer / Protocol
                  </TableHead>
                  <TableHead className="py-2 px-3">Destination</TableHead>
                  <TableHead className="py-2 px-3">
                    Upstream Supplier & MsgID
                  </TableHead>
                  <TableHead className="py-2 px-3">Status</TableHead>
                  <TableHead className="py-2 px-3 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
                {messages.slice(0, 7).map((msg) => (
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
                ))}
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
            {systemEvents.slice(0, 6).map((evt) => (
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
            ))}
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
