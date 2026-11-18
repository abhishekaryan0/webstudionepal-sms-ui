"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Network,
  Plus,
  ArrowUpDown,
  Check,
  X,
  Sliders,
  RefreshCw,
  Play,
  Trash2,
  Share2,
  ChevronUp,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  Layers,
} from "lucide-react";
import {
  routeGroupsApi,
  suppliersApi,
  RouteGroupRecord,
  RouteGroupMemberRecord,
  RouteGroupSimulateResponse,
  SupplierRecord,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

export default function RouteGroupsPage() {
  const [groups, setGroups] = useState<RouteGroupRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);

  // Simulator Modal
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [simGroup, setSimGroup] = useState<RouteGroupRecord | null>(null);
  const [simResult, setSimResult] = useState<RouteGroupSimulateResponse | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Create Form State
  const [createForm, setCreateForm] = useState({
    groupCode: "",
    name: "",
    description: "",
    destinationCountry: "NP",
    strategy: "PRIORITY_FAILOVER",
  });

  // Add Member Form State
  const [memberForm, setMemberForm] = useState({
    supplierId: "",
    priorityOrder: 1,
    trafficWeight: 100,
    supplierCostReference: 0.0092,
    tpsLimit: 250,
    failoverEligible: true,
  });

  // Load Groups and Suppliers
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [groupsRes, suppliersRes] = await Promise.allSettled([
        routeGroupsApi.list(),
        suppliersApi.list(),
      ]);

      if (groupsRes.status === "fulfilled" && groupsRes.value.success) {
        setGroups(groupsRes.value.data || []);
      }
      if (suppliersRes.status === "fulfilled" && suppliersRes.value.success) {
        const sups = (suppliersRes.value.data as any)?.items || (suppliersRes.value.data as any) || [];
        setSuppliers(sups);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load route groups");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Set default supplier in member form
  useEffect(() => {
    if (suppliers.length > 0 && !memberForm.supplierId) {
      setMemberForm((prev) => ({ ...prev, supplierId: suppliers[0].id }));
    }
  }, [suppliers, memberForm.supplierId]);

  // Handle Create Route Group
  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim()) {
      toast.error("Please enter a route group name");
      return;
    }

    const groupCode =
      createForm.groupCode.trim() ||
      `RG-${createForm.name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6)}-${Math.floor(Math.random() * 900 + 100)}`;

    try {
      const res = await routeGroupsApi.create({
        groupCode,
        name: createForm.name.trim(),
        description: createForm.description.trim() || undefined,
        destinationCountry: createForm.destinationCountry.trim() || undefined,
        strategy: createForm.strategy,
      });

      if (res.success) {
        toast.success(`Route group '${createForm.name}' created!`);
        setIsCreateModalOpen(false);
        setCreateForm({
          groupCode: "",
          name: "",
          description: "",
          destinationCountry: "NP",
          strategy: "PRIORITY_FAILOVER",
        });
        loadData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to create route group");
    }
  };

  // Handle Add Member
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroupId || !memberForm.supplierId) {
      toast.error("Please select a supplier");
      return;
    }

    try {
      const res = await routeGroupsApi.addMember(activeGroupId, {
        supplierId: memberForm.supplierId,
        priorityOrder: Number(memberForm.priorityOrder) || 1,
        trafficWeight: Number(memberForm.trafficWeight) || 50,
        supplierCostReference: Number(memberForm.supplierCostReference) || 0.009,
        tpsLimit: Number(memberForm.tpsLimit) || 200,
        failoverEligible: memberForm.failoverEligible,
      });

      if (res.success) {
        toast.success("Carrier supplier added to route group!");
        setIsAddMemberModalOpen(false);
        loadData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to add supplier to group");
    }
  };

  // Handle Toggle Member
  const handleToggleMember = async (member: RouteGroupMemberRecord) => {
    try {
      const res = await routeGroupsApi.toggleMember(member.id, !member.enabled);
      if (res.success) {
        toast.info(`Carrier ${member.supplier.name} ${!member.enabled ? "enabled" : "disabled"}`);
        setGroups((prev) =>
          prev.map((g) => ({
            ...g,
            members: g.members.map((m) => (m.id === member.id ? { ...m, enabled: !member.enabled } : m)),
          }))
        );
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to toggle supplier status");
    }
  };

  // Handle Shift Priority
  const handleShiftPriority = async (member: RouteGroupMemberRecord, direction: "UP" | "DOWN") => {
    try {
      const res = await routeGroupsApi.shiftPriority(member.id, direction);
      if (res.success) {
        toast.success(`Priority shifted ${direction.toLowerCase()}`);
        loadData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to adjust priority");
    }
  };

  // Handle Delete Member
  const handleDeleteMember = async (member: RouteGroupMemberRecord) => {
    if (!confirm(`Remove supplier '${member.supplier.name}' from this route group?`)) return;
    try {
      const res = await routeGroupsApi.deleteMember(member.id);
      if (res.success) {
        toast.success("Supplier removed from route group");
        loadData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove supplier");
    }
  };

  // Handle Delete Group
  const handleDeleteGroup = async (group: RouteGroupRecord) => {
    if (!confirm(`Are you sure you want to permanently delete route group '${group.name}' (${group.groupCode})?`)) return;
    try {
      const res = await routeGroupsApi.delete(group.id);
      if (res.success) {
        toast.success(`Route group '${group.name}' deleted`);
        setGroups((prev) => prev.filter((g) => g.id !== group.id));
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete route group");
    }
  };

  // Handle Simulate Group
  const handleOpenSimulate = async (group: RouteGroupRecord) => {
    setSimGroup(group);
    setIsSimulateModalOpen(true);
    setIsSimulating(true);
    setSimResult(null);

    try {
      const res = await routeGroupsApi.simulate(group.id);
      if (res.success) {
        setSimResult(res.data);
      }
    } catch (err: any) {
      toast.error(err?.message || "Route group simulation failed");
    } finally {
      setIsSimulating(false);
    }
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

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/routing">
              <Share2 className="w-3.5 h-3.5" />
              <span>Routing Policies</span>
            </Link>
          </Button>

          <Button onClick={() => setIsCreateModalOpen(true)} size="sm">
            <Plus className="w-3.5 h-3.5" />
            <span>Create Route Group</span>
          </Button>
        </div>
      </div>

      {/* Route Groups List */}
      {loading ? (
        <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mx-auto" />
          <p>Loading route groups, please wait...</p>
        </div>
      ) : groups.length === 0 ? (
        <Card className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
          <Network className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700">No Supplier Route Groups Found</p>
          <p className="text-[11px] text-slate-400">
            Create a unified route group to pool multiple upstream carriers with automated priority failover.
          </p>
          <Button onClick={() => setIsCreateModalOpen(true)} size="sm" className="mt-2">
            <Plus className="w-3.5 h-3.5" />
            <span>Create Route Group</span>
          </Button>
        </Card>
      ) : (
        <div className="space-y-5">
          {groups.map((group) => (
            <Card key={group.id} className="p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-sm font-bold text-slate-900">{group.name}</h2>
                    <span className="text-xs font-mono bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                      {group.groupCode} ({group.destinationCountry || "Global"})
                    </span>
                    <span className="text-xs font-mono bg-purple-50 text-purple-700 px-2 py-0.5 rounded border border-purple-200 font-semibold">
                      {group.strategy.replace("_", " ")}
                    </span>
                    <StatusBadge status={group.status} />
                  </div>
                  <p className="text-xs text-slate-500 font-sans mt-0.5">
                    {group.description || "No description provided."}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleOpenSimulate(group)}
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs font-mono text-blue-700 border-blue-200 hover:bg-blue-50"
                  >
                    <Play className="w-3.5 h-3.5 fill-blue-600" />
                    <span>Simulate Strategy</span>
                  </Button>

                  <Button
                    onClick={() => {
                      setActiveGroupId(group.id);
                      setIsAddMemberModalOpen(true);
                    }}
                    size="sm"
                    className="h-8 text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Carrier</span>
                  </Button>

                  <Button
                    onClick={() => handleDeleteGroup(group)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-rose-600"
                    title="Delete Route Group"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Suppliers in Group */}
              {group.members.length === 0 ? (
                <div className="p-6 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200 font-mono text-xs text-slate-500">
                  <p>No upstream carrier suppliers in this group.</p>
                  <Button
                    onClick={() => {
                      setActiveGroupId(group.id);
                      setIsAddMemberModalOpen(true);
                    }}
                    variant="outline"
                    size="sm"
                    className="mt-2 text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Attach First Carrier</span>
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <Table className="w-full text-xs text-left font-mono text-[11px]">
                    <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                      <TableRow>
                        <TableHead className="py-2.5 px-3">Priority</TableHead>
                        <TableHead className="py-2.5 px-3 font-sans">Carrier Supplier</TableHead>
                        <TableHead className="py-2.5 px-3">Protocol</TableHead>
                        <TableHead className="py-2.5 px-3">Traffic Weight</TableHead>
                        <TableHead className="py-2.5 px-3">Carrier Base Cost</TableHead>
                        <TableHead className="py-2.5 px-3">TPS Limit</TableHead>
                        <TableHead className="py-2.5 px-3">Health</TableHead>
                        <TableHead className="py-2.5 px-3">State</TableHead>
                        <TableHead className="py-2.5 px-3 text-right font-sans">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody className="divide-y divide-slate-100">
                      {group.members
                        .slice()
                        .sort((a, b) => a.priorityOrder - b.priorityOrder)
                        .map((s, idx) => (
                          <TableRow
                            key={s.id}
                            className={`hover:bg-slate-50 transition-colors ${!s.enabled ? "opacity-50 bg-slate-50/50" : ""}`}
                          >
                            <TableCell className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  s.priorityOrder === 1
                                    ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                                    : "bg-slate-100 text-slate-800"
                                }`}
                              >
                                Priority {s.priorityOrder} {s.priorityOrder === 1 ? "(Primary)" : "(Failover)"}
                              </span>
                            </TableCell>

                            <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                              {s.supplier?.name || "Unknown Carrier"}
                              <span className="text-[10px] text-slate-400 block font-mono">
                                {s.supplier?.id}
                              </span>
                            </TableCell>

                            <TableCell className="py-2.5 px-3">
                              <span className="font-mono text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                                {s.supplier?.protocol || "HTTP"}
                              </span>
                            </TableCell>

                            <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                              {s.trafficWeight}% Distribution
                            </TableCell>

                            <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                              ${Number(s.supplierCostReference || 0).toFixed(4)} / SMS
                            </TableCell>

                            <TableCell className="py-2.5 px-3 text-slate-700 font-mono">
                              {s.tpsLimit} TPS
                            </TableCell>

                            <TableCell className="py-2.5 px-3">
                              <span
                                className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                  s.healthStatus === "HEALTHY"
                                    ? "bg-emerald-50 text-emerald-700"
                                    : s.healthStatus === "DEGRADED"
                                    ? "bg-amber-50 text-amber-700"
                                    : "bg-rose-50 text-rose-700"
                                }`}
                              >
                                {s.healthStatus}
                              </span>
                            </TableCell>

                            <TableCell className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  s.enabled ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                                }`}
                              >
                                {s.enabled ? "Enabled" : "Disabled"}
                              </span>
                            </TableCell>

                            <TableCell className="py-2.5 px-3 text-right font-sans">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  onClick={() => handleShiftPriority(s, "UP")}
                                  disabled={idx === 0}
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-slate-500 hover:text-slate-900"
                                  title="Shift Priority Up"
                                >
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </Button>

                                <Button
                                  onClick={() => handleShiftPriority(s, "DOWN")}
                                  disabled={idx === group.members.length - 1}
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-slate-500 hover:text-slate-900"
                                  title="Shift Priority Down"
                                >
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </Button>

                                <Button
                                  onClick={() => handleToggleMember(s)}
                                  variant="ghost"
                                  size="sm"
                                  className={`h-7 px-2 text-[10px] font-mono ${
                                    s.enabled ? "text-rose-600 hover:bg-rose-50" : "text-emerald-600 hover:bg-emerald-50"
                                  }`}
                                >
                                  {s.enabled ? "Disable" : "Enable"}
                                </Button>

                                <Button
                                  onClick={() => handleDeleteMember(s)}
                                  variant="ghost"
                                  size="icon"
                                  className="h-7 w-7 text-slate-400 hover:text-rose-600"
                                  title="Remove from group"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Create Route Group Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create Wholesale Carrier Route Group"
        subtitle="Group multiple upstream suppliers for auto-failover, round-robin weighting or LCR"
        maxWidth="lg"
      >
        <form onSubmit={handleCreateGroup} className="space-y-4 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Group Name *</label>
              <Input
                type="text"
                placeholder="e.g. South Asia Tier-1 Failover Group"
                value={createForm.name}
                onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                className="w-full text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Group Code</label>
              <Input
                type="text"
                placeholder="e.g. RG-SA-TIER1 (Auto-generated if blank)"
                value={createForm.groupCode}
                onChange={(e) => setCreateForm({ ...createForm, groupCode: e.target.value })}
                className="w-full text-xs font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Dispatch Strategy</label>
              <Select
                value={createForm.strategy}
                onValueChange={(v) => setCreateForm({ ...createForm, strategy: v })}
              >
                <SelectTrigger className="w-full text-xs font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PRIORITY_FAILOVER">Priority Failover (1st &rarr; 2nd &rarr; 3rd)</SelectItem>
                  <SelectItem value="WEIGHTED_DISTRIBUTION">Weighted Round Robin (%)</SelectItem>
                  <SelectItem value="LOWEST_COST">Lowest Cost Routing (LCR Cost Tree)</SelectItem>
                  <SelectItem value="QUALITY_SCORING">Quality Scoring (ASR & Latency First)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Destination Country ISO2</label>
              <Input
                type="text"
                placeholder="e.g. NP, BD, IN, or Global"
                value={createForm.destinationCountry}
                onChange={(e) => setCreateForm({ ...createForm, destinationCountry: e.target.value })}
                className="w-full text-xs font-mono uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Description / Routing Purpose</label>
            <Input
              type="text"
              placeholder="e.g. Direct OTP routes for South Asia with automatic failover between EJOIN and BulkSMS"
              value={createForm.description}
              onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
              className="w-full text-xs"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button type="button" onClick={() => setIsCreateModalOpen(false)} variant="ghost" size="sm">
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Create Route Group
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Member Supplier Modal */}
      <Modal
        isOpen={isAddMemberModalOpen}
        onClose={() => setIsAddMemberModalOpen(false)}
        title="Attach Carrier Supplier to Group"
        subtitle="Specify priority order, traffic allocation weight, and cost deck reference"
        maxWidth="md"
      >
        <form onSubmit={handleAddMember} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Carrier Supplier *</label>
            <Select
              value={memberForm.supplierId}
              onValueChange={(v) => setMemberForm({ ...memberForm, supplierId: v })}
            >
              <SelectTrigger className="w-full text-xs font-sans">
                <SelectValue placeholder="Select carrier..." />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name} ({s.protocol}) &bull; {s.status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Priority Tier (1 = Primary)</label>
              <Input
                type="number"
                min="1"
                max="99"
                value={memberForm.priorityOrder}
                onChange={(e) => setMemberForm({ ...memberForm, priorityOrder: Number(e.target.value) })}
                className="w-full text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Traffic Weight (%)</label>
              <Input
                type="number"
                min="1"
                max="100"
                value={memberForm.trafficWeight}
                onChange={(e) => setMemberForm({ ...memberForm, trafficWeight: Number(e.target.value) })}
                className="w-full text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Supplier Cost ($)</label>
              <Input
                type="number"
                step="0.0001"
                min="0"
                value={memberForm.supplierCostReference}
                onChange={(e) => setMemberForm({ ...memberForm, supplierCostReference: Number(e.target.value) })}
                className="w-full text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">TPS Limit</label>
              <Input
                type="number"
                min="1"
                value={memberForm.tpsLimit}
                onChange={(e) => setMemberForm({ ...memberForm, tpsLimit: Number(e.target.value) })}
                className="w-full text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200 rounded">
            <div>
              <strong className="text-slate-900 block text-xs">Failover Standby Eligible</strong>
              <span className="text-[10px] text-slate-500">Allow engine to switch to this carrier if primary fails</span>
            </div>
            <Switch
              checked={memberForm.failoverEligible}
              onCheckedChange={(v) => setMemberForm({ ...memberForm, failoverEligible: v })}
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button type="button" onClick={() => setIsAddMemberModalOpen(false)} variant="ghost" size="sm">
              Cancel
            </Button>
            <Button type="submit" size="sm">
              Attach Carrier
            </Button>
          </div>
        </form>
      </Modal>

      {/* Group Simulation Modal */}
      <Modal
        isOpen={isSimulateModalOpen}
        onClose={() => setIsSimulateModalOpen(false)}
        title="Route Group Strategy Simulator"
        subtitle={`Evaluation of dispatch policy for group: ${simGroup?.name || ""}`}
        maxWidth="md"
      >
        <div className="space-y-4 text-xs font-sans">
          {isSimulating ? (
            <div className="p-8 text-center font-mono space-y-2 text-slate-500">
              <RefreshCw className="w-5 h-5 animate-spin mx-auto text-blue-600" />
              <p>Simulating carrier selection policy...</p>
            </div>
          ) : simResult ? (
            <div className="space-y-3 font-mono">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-md space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-800">Selected Upstream Carrier</span>
                <div className="flex items-center justify-between text-slate-900 text-sm font-bold">
                  <span>{simResult.selectedSupplier?.name || "No Eligible Carrier"}</span>
                  <span className="text-emerald-700 font-mono">${Number(simResult.selectedSupplier?.cost || 0).toFixed(4)}</span>
                </div>
                <p className="text-[11px] text-slate-600 font-sans mt-1">
                  Reason: <strong className="text-slate-900">{simResult.selectionReason}</strong>
                </p>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-slate-600 block mb-1">
                  Tier Priority Cascade (Failover Chain)
                </span>
                <div className="space-y-1.5">
                  {(simResult.tierCascade || (simResult as any).failoverSequence || []).map((tc: any, idx: number) => (
                    <div
                      key={tc.supplierId || idx}
                      className="p-2 border border-slate-200 rounded flex items-center justify-between text-[11px] bg-slate-50"
                    >
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 font-bold text-[10px]">
                          Tier {tc.priorityOrder ?? tc.priority ?? idx + 1}
                        </span>
                        <span className="font-semibold text-slate-900">{tc.name || tc.supplierName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>Weight: {tc.weight}%</span>
                        <span className="font-bold text-slate-800">${Number(tc.cost || 0).toFixed(4)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 font-mono text-center">No simulation results available.</p>
          )}

          <div className="pt-3 border-t border-slate-200 flex justify-end">
            <Button onClick={() => setIsSimulateModalOpen(false)} size="sm">
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
