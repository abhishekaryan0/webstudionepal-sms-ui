"use client";

import React from "react";
import Link from "next/link";
import { TrendingUp, DollarSign, Activity, PieChart as PieIcon } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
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

const MONTHLY_REVENUE_DATA = [
  { month: "May", revenue: 84000, cost: 56000, profit: 28000 },
  { month: "Jun", revenue: 98000, cost: 64000, profit: 34000 },
  { month: "Jul", revenue: 112000, cost: 74000, profit: 38000 },
  { month: "Aug", revenue: 125000, cost: 82000, profit: 43000 },
  { month: "Sep", revenue: 142000, cost: 94000, profit: 48000 },
  { month: "Oct", revenue: 168000, cost: 112000, profit: 56000 },
];

export default function RevenueProfitPage() {
  const { customers, suppliers } = useAppData();

  const totalCustomerBalance = customers.reduce((acc, c) => acc + c.balance, 0);
  const totalSupplierPayable = suppliers.reduce((acc, s) => acc + s.balance, 0);

  const mtdRevenue = 168000;
  const mtdCost = 112000;
  const mtdProfit = mtdRevenue - mtdCost;
  const marginPct = (mtdProfit / mtdRevenue) * 100;

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Revenue, Cost & Gross Margin Analytics
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Telecom wholesale profitability: Ingress client billing vs. Upstream supplier termination costs
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="MTD Customer Revenue"
          value={formatCurrency(mtdRevenue)}
          subtitle="Downstream Billings"
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="MTD Supplier Cost"
          value={formatCurrency(mtdCost)}
          subtitle="Upstream Termination"
          icon={DollarSign}
          highlightColor="amber"
        />
        <StatCard
          title="MTD Gross Profit"
          value={formatCurrency(mtdProfit)}
          subtitle={`${marginPct.toFixed(1)}% Gross Margin`}
          icon={TrendingUp}
          highlightColor="emerald"
        />
        <StatCard
          title="Customer Credit Exposure"
          value={formatCurrency(totalCustomerBalance)}
          subtitle="Available Prepaid Balances"
          icon={Activity}
          highlightColor="purple"
        />
      </div>

      {/* Monthly Chart */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="border-b border-slate-100 pb-3 mb-3">
          <h2 className="text-xs font-bold text-slate-800 uppercase font-mono tracking-wider">
            6-Month Wholesale Revenue vs. Upstream Carrier Cost ($ USD)
          </h2>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MONTHLY_REVENUE_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={(val) => `$${val / 1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: "#0f172a", border: "none", borderRadius: "6px", color: "#fff", fontSize: "11px", fontFamily: "monospace" }}
                formatter={(val: any) => [formatCurrency(Number(val) || 0), ""]}
              />
              <Legend wrapperStyle={{ fontSize: "11px", fontFamily: "monospace" }} />
              <Bar dataKey="revenue" name="Customer Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cost" name="Carrier Cost" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Gross Profit" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
