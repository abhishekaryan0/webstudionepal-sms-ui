"use client";

import React from "react";
import Link from "next/link";
import { Network, Plus, ArrowUpDown, Check, X, Sliders } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";

export default function RouteGroupsPage() {
  const { routeGroups, toggleRouteSupplier, updateRoutePriority } = useAppData();

  const handleToggle = (groupId: string, supplierId: string, supplierName: string) => {
    toggleRouteSupplier(groupId, supplierId);
    toast.info(`Toggled supplier ${supplierName} status in route group`);
  };

  const handleShiftPriority = (groupId: string, supplierId: string, currentPriority: number) => {
    const nextPriority = currentPriority === 1 ? 2 : 1;
    updateRoutePriority(groupId, supplierId, nextPriority);
    toast.success(`Updated priority to Priority ${nextPriority}`);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Supplier Route Groups & Tier-1 Priority Trees
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              MULTI-SUPPLIER FAILOVER
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Bundle multiple upstream SMS carriers into a unified route group with weighted priority and auto-switch
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {routeGroups.map((group) => (
          <div key={group.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-900">{group.name}</h2>
                  <span className="text-xs font-mono bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                    {group.id} ({group.country})
                  </span>
                  <StatusBadge status={group.status} />
                </div>
                <p className="text-xs text-slate-500 font-sans mt-0.5">{group.description}</p>
              </div>
            </div>

            {/* Suppliers in Group */}
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs text-left font-mono text-[11px]">
                <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Priority</th>
                    <th className="py-2.5 px-3 font-sans">Supplier Carrier</th>
                    <th className="py-2.5 px-3">Traffic Weight</th>
                    <th className="py-2.5 px-3">Carrier Base Cost</th>
                    <th className="py-2.5 px-3">State</th>
                    <th className="py-2.5 px-3 text-right font-sans">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {group.suppliers.map((s) => (
                    <tr key={s.supplierId} className={`hover:bg-slate-50 ${!s.enabled ? "opacity-50 bg-slate-50/50" : ""}`}>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          s.priority === 1 ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-800"
                        }`}>
                          Priority {s.priority} {s.priority === 1 ? "(Primary)" : "(Failover)"}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                        {s.supplierName}
                        <span className="text-[10px] text-slate-400 block font-mono">{s.supplierId}</span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-900">{s.weight}% Distribution</td>
                      <td className="py-2.5 px-3 font-bold text-slate-800">${s.cost.toFixed(4)} / SMS</td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          s.enabled ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                        }`}>
                          {s.enabled ? "Enabled" : "Disabled"}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-sans">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleShiftPriority(group.id, s.supplierId, s.priority)}
                            className="px-2 py-1 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded"
                          >
                            Toggle Priority
                          </button>
                          <button
                            onClick={() => handleToggle(group.id, s.supplierId, s.supplierName)}
                            className={`px-2 py-1 text-[10px] font-semibold rounded ${
                              s.enabled
                                ? "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                            }`}
                          >
                            {s.enabled ? "Disable" : "Enable"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
