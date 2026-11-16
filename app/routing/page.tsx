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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
          <Button asChild variant="outline" size="sm">
            <Link href="/route-groups">
              Route Groups
            </Link>
          </Button>
          <Button
            onClick={() => setIsAddModalOpen(true)}
            size="sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Route</span>
          </Button>
        </div>
      </div>

      {/* Rules Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Route ID & Name</TableHead>
                <TableHead className="py-2.5 px-3">Routing Policy Type</TableHead>
                <TableHead className="py-2.5 px-3">Match Condition</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Target Upstream Supplier</TableHead>
                <TableHead className="py-2.5 px-3">Priority</TableHead>
                <TableHead className="py-2.5 px-3">Base Cost</TableHead>
                <TableHead className="py-2.5 px-3">Client Selling Rate</TableHead>
                <TableHead className="py-2.5 px-3">Gross Margin</TableHead>
                <TableHead className="py-2.5 px-3">TPS Ceiling</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {routingRules.map((rule) => {
                const margin = rule.sellingRate - rule.cost;
                const marginPct = (margin / rule.sellingRate) * 100;
                return (
                  <TableRow key={rule.id} className="hover:bg-slate-50">
                    <TableCell className="py-2.5 px-3 font-sans">
                      <strong className="text-slate-900 block">{rule.name}</strong>
                      <span className="text-[10px] text-slate-400 font-mono">{rule.id}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                        {rule.type}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-800">{rule.condition}</TableCell>
                    <TableCell className="py-2.5 px-3 font-sans font-semibold text-blue-600">
                      {rule.targetSupplier}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900">Priority {rule.priority}</TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600">${rule.cost.toFixed(4)}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900">${rule.sellingRate.toFixed(4)}</TableCell>
                    <TableCell className="py-2.5 px-3 text-emerald-700 font-bold">
                      ${margin.toFixed(4)} ({marginPct.toFixed(1)}%)
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">{rule.tpsLimit} TPS</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={rule.status} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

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
              <Input
                type="text"
                placeholder="e.g. Nepal Premium Route"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Routing Policy Type</label>
              <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v as any })}>
                <SelectTrigger className="w-full font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Country-Based">Country-Based (Prefix)</SelectItem>
                  <SelectItem value="Customer-Specific">Customer-Specific Account Route</SelectItem>
                  <SelectItem value="Operator-Based">Operator-Based (MCC-MNC)</SelectItem>
                  <SelectItem value="Lowest-Cost">Lowest-Cost Routing (LCR)</SelectItem>
                  <SelectItem value="Priority">Priority Route</SelectItem>
                  <SelectItem value="Failover">Failover Standby Route</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Match Criteria</label>
              <Input
                type="text"
                placeholder="e.g. Prefix: +97798*"
                value={formData.condition}
                onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Target Supplier</label>
              <Select value={formData.targetSupplier} onValueChange={(v) => setFormData({ ...formData, targetSupplier: v })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={`${s.name} (${s.id})`}>
                      {s.name} ({s.protocol} - {s.country})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Supplier Cost ($)</label>
              <Input
                type="number"
                step="0.0001"
                value={formData.cost}
                onChange={(e) => setFormData({ ...formData, cost: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Selling Rate ($)</label>
              <Input
                type="number"
                step="0.0001"
                value={formData.sellingRate}
                onChange={(e) => setFormData({ ...formData, sellingRate: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Priority Order</label>
              <Input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              variant="ghost"
            >
              Cancel
            </Button>
            <Button
              type="submit"
            >
              Confirm Route
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
