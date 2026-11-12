"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sliders, Plus, Filter, CheckCircle2 } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";

export default function RoutingRulesPage() {
  const { routingRules, suppliers } = useAppData();

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SMS Routing Rules Engine
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              RULE POLICIES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Rule-based routing: Customer-specific, Country/Prefix, Operator MCC-MNC, Lowest-Cost (LCR), and Priority
          </p>
        </div>

        <Link
          href="/routing"
          className="px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm"
        >
          Routing Console
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {routingRules.map((rule) => (
          <div key={rule.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <span className="font-bold text-slate-900 text-sm font-sans block">{rule.name}</span>
                <span className="text-[10px] text-slate-400">{rule.id} &bull; Type: {rule.type}</span>
              </div>
              <StatusBadge status={rule.status} />
            </div>

            <div className="space-y-1.5 text-[11px] text-slate-700 bg-slate-50 p-2.5 rounded border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-400">Match Pattern:</span>
                <strong className="text-slate-900">{rule.condition}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Target Supplier:</span>
                <strong className="text-blue-600">{rule.targetSupplier}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Carrier Cost / Sell Rate:</span>
                <span>${rule.cost.toFixed(4)} / ${rule.sellingRate.toFixed(4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Priority Level:</span>
                <span className="text-emerald-700 font-bold">Priority {rule.priority}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
