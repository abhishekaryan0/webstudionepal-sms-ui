"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  Activity,
  RefreshCw,
  Loader2,
  BarChart3,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import {
  customersApi,
  type RevenueAnalyticsResponse,
  ApiClientError,
} from "@/lib/api-client";
import { StatCard } from "@/components/ui/stat-card";
import { formatCurrency, formatNumber } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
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

export default function RevenueProfitPage() {
  const [analytics, setAnalytics] = useState<RevenueAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await customersApi.getRevenueAnalytics();
      if (res.data) {
        setAnalytics(res.data);
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load revenue analytics";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchAnalytics();
  };

  const summary = analytics?.summary || {
    totalRevenue: 0,
    totalCost: 0,
    grossProfit: 0,
    grossMarginPct: 0,
    totalPrepaidBalance: 0,
    totalMessages: 0,
  };

  const monthlyData = analytics?.monthly || [];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Revenue, Cost & Gross Margin Analytics
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              POSTGRESQL AGGREGATED
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Telecom wholesale profitability: Ingress client billing vs. Upstream supplier termination costs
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
            <Link href="/transactions">
              Audit Ledger
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Total Ingress Revenue"
          value={formatCurrency(summary.totalRevenue)}
          subtitle={`${summary.totalMessages} Billable SMS Ingress`}
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="Carrier Termination Cost"
          value={formatCurrency(summary.totalCost)}
          subtitle="Upstream Supplier Settlements"
          icon={DollarSign}
          highlightColor="amber"
        />
        <StatCard
          title="Gross Profit Margin"
          value={formatCurrency(summary.grossProfit)}
          subtitle={`${summary.grossMarginPct.toFixed(1)}% Realized Margin`}
          icon={TrendingUp}
          highlightColor="emerald"
        />
        <StatCard
          title="Customer Prepaid Reserves"
          value={formatCurrency(summary.totalPrepaidBalance)}
          subtitle="Undrawn Ingress Balances"
          icon={Activity}
          highlightColor="purple"
        />
      </div>

      {/* Monthly Chart */}
      <Card className="p-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
          <div>
            <h2 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">
              6-Month Rolling Revenue vs. Carrier Termination Cost ($ USD)
            </h2>
            <p className="text-[11px] text-slate-500 font-mono mt-0.5">
              Aggregated from authentic database message billing and carrier termination records
            </p>
          </div>
          <span className="text-[10px] font-mono font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
            Live Database Metrics
          </span>
        </div>

        {loading ? (
          <div className="h-72 flex flex-col items-center justify-center text-slate-500 font-sans">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600 mb-2" />
            Computing carrier profitability metrics...
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  tickFormatter={(val) => `$${Number(val).toFixed(2)}`}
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
                  formatter={(val: any) => [formatCurrency(Number(val) || 0), ""]}
                />
                <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "monospace" }} />
                <Bar
                  dataKey="revenue"
                  name="Customer Revenue"
                  fill="#2563EB"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="cost"
                  name="Carrier Cost"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="profit"
                  name="Gross Profit"
                  fill="#10B981"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Monthly Breakdown Table */}
      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">
            Monthly Profitability Breakdown
          </h3>
          <span className="text-[11px] font-mono text-slate-500">
            Last 6 calendar months
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Period</TableHead>
                <TableHead className="py-2.5 px-3">Traffic Volume</TableHead>
                <TableHead className="py-2.5 px-3">Customer Revenue</TableHead>
                <TableHead className="py-2.5 px-3">Carrier Termination Cost</TableHead>
                <TableHead className="py-2.5 px-3">Gross Profit</TableHead>
                <TableHead className="py-2.5 px-3 text-right">Gross Margin %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {monthlyData.map((m) => {
                const margin = m.revenue > 0 ? ((m.profit / m.revenue) * 100).toFixed(1) : "0.0";
                return (
                  <TableRow key={m.yearMonth} className="hover:bg-slate-50/80 transition-colors">
                    <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                      {m.month} ({m.yearMonth})
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600">
                      {formatNumber(m.messages)} SMS
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-semibold text-blue-700">
                      {formatCurrency(m.revenue)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-semibold text-amber-700">
                      {formatCurrency(m.cost)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-emerald-700">
                      {formatCurrency(m.profit)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-bold text-slate-900">
                      {margin}%
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
