"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Share2,
  Plus,
  Sliders,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Search,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { RoutingRule } from "@/types";

export default function RoutingPage() {
  const { routingRules, suppliers, addRoutingRule } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form
  const [formData, setFormData] = useState({
    name: "",
    type: "Country-Based" as RoutingRule["type"],
    condition: "Prefix: +977*",
    targetSupplier: "Nepal SMS Provider (SUP-NP-01)",
    cost: 0.0092,
    sellingRate: 0.0145,
    priority: 1,
    tpsLimit: 250,
    status: "Active" as "Active" | "Disabled",
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error("Please enter a route name");
      return;
    }

    addRoutingRule({
      name: formData.name,
      type: formData.type,
      condition: formData.condition,
      targetSupplier: formData.targetSupplier,
      cost: Number(formData.cost) || 0.01,
      sellingRate: Number(formData.sellingRate) || 0.015,
      priority: Number(formData.priority) || 1,
      tpsLimit: Number(formData.tpsLimit) || 150,
      status: formData.status,
    });

    toast.success(`Routing rule '${formData.name}' created!`);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Wholesale Routing Management & LCR Engine
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              CARRIER SWITCHING RULES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Configure dynamic prefix routing, lowest cost routing (LCR), and supplier priorities
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/route-groups"
            className="px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 shadow-xs"
          >
            Route Groups
          </Link>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Route</span>
          </button>
        </div>
      </div>

      {/* Rules Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Route ID & Name</th>
                <th className="py-2.5 px-3">Routing Policy Type</th>
                <th className="py-2.5 px-3">Match Condition</th>
                <th className="py-2.5 px-3 font-sans">Target Upstream Supplier</th>
                <th className="py-2.5 px-3">Priority</th>
                <th className="py-2.5 px-3">Base Cost</th>
                <th className="py-2.5 px-3">Client Selling Rate</th>
                <th className="py-2.5 px-3">Gross Margin</th>
                <th className="py-2.5 px-3">TPS Ceiling</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {routingRules.map((rule) => {
                const margin = rule.sellingRate - rule.cost;
                const marginPct = (margin / rule.sellingRate) * 100;
                return (
                  <tr key={rule.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-sans">
                      <strong className="text-slate-900 block">{rule.name}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">{rule.id}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                        {rule.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{rule.condition}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-blue-600">
                      {rule.targetSupplier}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">Priority {rule.priority}</td>
                    <td className="py-2.5 px-3 text-slate-600">${rule.cost.toFixed(4)}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">${rule.sellingRate.toFixed(4)}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-bold">
                      ${margin.toFixed(4)} ({marginPct.toFixed(1)}%)
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{rule.tpsLimit} TPS</td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={rule.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Route Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Wholesale Routing Policy"
        subtitle="Defines carrier selection criteria, priority weights, and financial rate deck"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Route Name *</label>
              <input
                type="text"
                placeholder="e.g. Nepal Premium Route"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Routing Policy Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full p-2 border border-slate-200 rounded-md font-mono"
              >
                <option value="Country-Based">Country-Based (Prefix)</option>
                <option value="Customer-Specific">Customer-Specific Account Route</option>
                <option value="Operator-Based">Operator-Based (MCC-MNC)</option>
                <option value="Lowest-Cost">Lowest-Cost Routing (LCR)</option>
                <option value="Priority">Priority Route</option>
                <option value="Failover">Failover Standby Route</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Match Criteria</label>
              <input
                type="text"
                placeholder="e.g. Prefix: +97798*"
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Target Supplier</label>
              <select
                value={formData.targetSupplier}
                onChange={(e) => setFormData({ ...formData, targetSupplier: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={`${s.name} (${s.id})`}>
                    {s.name} ({s.protocol} - {s.country})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Supplier Cost ($)</label>
              <input
                type="number"
                step="0.0001"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Selling Rate ($)</label>
              <input
                type="number"
                step="0.0001"
                value={formData.sellingRate}
                onChange={(e) => setFormData({ ...formData, sellingRate: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Priority Order</label>
              <input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 shadow-sm"
            >
              Confirm Route
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
