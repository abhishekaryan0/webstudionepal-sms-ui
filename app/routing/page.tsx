"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Share2,
  Plus,
  Search,
  RefreshCw,
  Play,
  CheckCircle2,
  AlertTriangle,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Layers,
  Power,
  Sliders,
  DollarSign,
  Gauge,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  routingApi,
  suppliersApi,
  routeGroupsApi,
  customersApi,
  RoutingRuleRecord,
  RouteGroupRecord,
  RouteSimulateResponse,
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

export default function RoutingPage() {
  const [rules, setRules] = useState<RoutingRuleRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [routeGroups, setRouteGroups] = useState<RouteGroupRecord[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; companyName?: string; customerCode?: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [targetType, setTargetType] = useState<"SUPPLIER" | "ROUTE_GROUP">("SUPPLIER");
  const [formData, setFormData] = useState({
    ruleCode: "",
    name: "",
    description: "",
    policyType: "PREFIX_BASED",
    targetSupplierId: "",
    targetRouteGroupId: "",
    priority: 1,
    supplierBaseCost: 0.0092,
    customerSellingRate: 0.0145,
    currency: "USD",
    tpsCeiling: 250,
    conditionType: "PREFIX",
    conditionOperator: "STARTS_WITH",
    conditionValue: "977",
  });

  // Simulator State
  const [simPhone, setSimPhone] = useState("+9779841234567");
  const [simCustomerId, setSimCustomerId] = useState<string>("ALL");
  const [simSenderId, setSimSenderId] = useState("");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<RouteSimulateResponse | null>(null);

  // Load Initial Data
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [rulesRes, suppliersRes, groupsRes, customersRes] = await Promise.allSettled([
        routingApi.list(),
        suppliersApi.list(),
        routeGroupsApi.list(),
        customersApi.list(),
      ]);

      if (rulesRes.status === "fulfilled" && rulesRes.value.success) {
        setRules(rulesRes.value.data || []);
      }
      if (suppliersRes.status === "fulfilled" && suppliersRes.value.success) {
        const sups = (suppliersRes.value.data as any)?.items || (suppliersRes.value.data as any) || [];
        setSuppliers(sups);
      }
      if (groupsRes.status === "fulfilled" && groupsRes.value.success) {
        setRouteGroups(groupsRes.value.data || []);
      }
      if (customersRes.status === "fulfilled" && customersRes.value.success) {
        const custs = (customersRes.value.data as any)?.items || customersRes.value.data || [];
        setCustomers(custs);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load routing data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Set default target supplier when modal opens
  useEffect(() => {
    if (suppliers.length > 0 && !formData.targetSupplierId) {
      setFormData((prev) => ({ ...prev, targetSupplierId: suppliers[0].id }));
    }
    if (routeGroups.length > 0 && !formData.targetRouteGroupId) {
      setFormData((prev) => ({ ...prev, targetRouteGroupId: routeGroups[0].id }));
    }
  }, [suppliers, routeGroups, formData.targetSupplierId, formData.targetRouteGroupId]);

  // Filtered Rules
  const filteredRules = useMemo(() => {
    return rules.filter((r) => {
      const matchesSearch =
        !searchTerm ||
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.ruleCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.targetSupplier?.name && r.targetSupplier.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (r.targetRouteGroup?.name && r.targetRouteGroup.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        r.conditions.some((c) => c.value.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [rules, searchTerm, statusFilter]);

  // Handle Create Rule
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter a route name");
      return;
    }

    const ruleCode =
      formData.ruleCode.trim() ||
      `RR-${formData.name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)}-${Math.floor(Math.random() * 900 + 100)}`;

    setIsSubmitting(true);
    try {
      const payload: any = {
        ruleCode,
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        policyType: formData.policyType,
        targetSupplierId: targetType === "SUPPLIER" ? formData.targetSupplierId || undefined : undefined,
        targetRouteGroupId: targetType === "ROUTE_GROUP" ? formData.targetRouteGroupId || undefined : undefined,
        priority: Number(formData.priority) || 1,
        supplierBaseCost: Number(formData.supplierBaseCost) || 0.009,
        customerSellingRate: Number(formData.customerSellingRate) || 0.014,
        currency: formData.currency || "USD",
        tpsCeiling: Number(formData.tpsCeiling) || 200,
        conditions: formData.conditionValue.trim()
          ? [
              {
                conditionType: formData.conditionType,
                operator: formData.conditionOperator,
                value: formData.conditionValue.trim(),
                logicGate: "AND",
              },
            ]
          : [],
      };

      const res = await routingApi.create(payload);
      if (res.success) {
        toast.success(`Routing policy '${formData.name}' created successfully!`);
        setIsAddModalOpen(false);
        setFormData({
          ruleCode: "",
          name: "",
          description: "",
          policyType: "PREFIX_BASED",
          targetSupplierId: suppliers[0]?.id || "",
          targetRouteGroupId: routeGroups[0]?.id || "",
          priority: 1,
          supplierBaseCost: 0.0092,
          customerSellingRate: 0.0145,
          currency: "USD",
          tpsCeiling: 250,
          conditionType: "PREFIX",
          conditionOperator: "STARTS_WITH",
          conditionValue: "977",
        });
        loadData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to create routing rule");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Status Toggle
  const handleToggleStatus = async (rule: RoutingRuleRecord) => {
    const nextStatus = rule.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const res = await routingApi.toggleStatus(rule.id, nextStatus as any);
      if (res.success) {
        toast.success(`Route '${rule.name}' is now ${nextStatus}`);
        setRules((prev) => prev.map((r) => (r.id === rule.id ? { ...r, status: nextStatus as any } : r)));
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update route status");
    }
  };

  // Handle Delete
  const handleDelete = async (rule: RoutingRuleRecord) => {
    if (!confirm(`Are you sure you want to permanently delete rule '${rule.name}' (${rule.ruleCode})?`)) {
      return;
    }
    try {
      const res = await routingApi.delete(rule.id);
      if (res.success) {
        toast.success(`Rule '${rule.name}' deleted`);
        setRules((prev) => prev.filter((r) => r.id !== rule.id));
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete rule");
    }
  };

  // Handle Route Simulation
  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!simPhone.trim()) {
      toast.error("Please enter a destination phone number");
      return;
    }

    setIsSimulating(true);
    setSimResult(null);
    try {
      const res = await routingApi.simulate({
        destination: simPhone.trim(),
        destinationNumber: simPhone.trim(),
        customerId: simCustomerId !== "ALL" ? simCustomerId : undefined,
        senderId: simSenderId.trim() || undefined,
      } as any);

      if (res.success) {
        setSimResult(res.data);
        toast.success("Route simulation completed!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Simulation failed");
    } finally {
      setIsSimulating(false);
    }
  };

  // Margin calculation helper
  const calculateMargin = (cost: any, rate: any) => {
    const numCost = Number(cost || 0);
    const numRate = Number(rate || 0);
    const margin = numRate - numCost;
    const marginPct = numRate > 0 ? (margin / numRate) * 100 : 0;
    return { margin, marginPct };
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
          <Button
            onClick={() => setIsSimulateModalOpen(true)}
            variant="outline"
            size="sm"
            className="border-blue-300 text-blue-700 hover:bg-blue-50"
          >
            <Play className="w-3.5 h-3.5 text-blue-600 fill-blue-600" />
            <span>Test Route / Simulator</span>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/route-groups">
              <Share2 className="w-3.5 h-3.5" />
              <span>Route Groups</span>
            </Link>
          </Button>

          <Button onClick={() => setIsAddModalOpen(true)} size="sm">
            <Plus className="w-3.5 h-3.5" />
            <span>Create Route</span>
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="p-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
          <div className="relative w-full sm:w-80">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by route code, name, supplier, prefix..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 text-xs font-mono h-8"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-slate-500 text-[11px] font-sans">Status:</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-36 text-xs font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="ACTIVE">Active Only</SelectItem>
                <SelectItem value="INACTIVE">Inactive Only</SelectItem>
                <SelectItem value="SUSPENDED">Suspended Only</SelectItem>
              </SelectContent>
            </Select>

            <Button onClick={loadData} variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-900" title="Refresh">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Rules Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mx-auto" />
            <p>Loading routing policies, please wait...</p>
          </div>
        ) : filteredRules.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
            <Share2 className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-700">No Wholesale Routing Rules Found</p>
            <p className="text-[11px] text-slate-400">
              {rules.length === 0
                ? "Configure your first carrier routing policy to begin switching SMS traffic."
                : "No routes match your search filters."}
            </p>
            {rules.length === 0 && (
              <Button onClick={() => setIsAddModalOpen(true)} size="sm" className="mt-2">
                <Plus className="w-3.5 h-3.5" />
                <span>Create Wholesale Route</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Route ID & Name</TableHead>
                  <TableHead className="py-2.5 px-3">Policy Type</TableHead>
                  <TableHead className="py-2.5 px-3">Match Condition</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Target Upstream Carrier / Group</TableHead>
                  <TableHead className="py-2.5 px-3">Priority</TableHead>
                  <TableHead className="py-2.5 px-3">Base Cost</TableHead>
                  <TableHead className="py-2.5 px-3">Client Selling Rate</TableHead>
                  <TableHead className="py-2.5 px-3">Gross Margin</TableHead>
                  <TableHead className="py-2.5 px-3">TPS Ceiling</TableHead>
                  <TableHead className="py-2.5 px-3">Status</TableHead>
                  <TableHead className="py-2.5 px-3 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredRules.map((rule) => {
                  const { margin, marginPct } = calculateMargin(rule.supplierBaseCost, rule.customerSellingRate);
                  const firstCondition = rule.conditions[0];
                  const conditionStr = firstCondition
                    ? `${firstCondition.conditionType}: ${firstCondition.value}${firstCondition.operator === "STARTS_WITH" ? "*" : ""}`
                    : "Catch-All (All Traffic)";

                  return (
                    <TableRow key={rule.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="py-2.5 px-3 font-sans">
                        <strong className="text-slate-900 block text-xs">{rule.name}</strong>
                        <span className="text-[10px] text-slate-400 font-mono tracking-tight">{rule.ruleCode}</span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-200">
                          {rule.policyType.replace("_", " ")}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                        {conditionStr}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans">
                        {rule.targetSupplier ? (
                          <div>
                            <span className="font-semibold text-blue-600 block">{rule.targetSupplier.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{rule.targetSupplier.protocol} Direct</span>
                          </div>
                        ) : rule.targetRouteGroup ? (
                          <div>
                            <span className="font-semibold text-purple-600 block">{rule.targetRouteGroup.name}</span>
                            <span className="text-[10px] text-purple-500 font-mono">Route Group ({rule.targetRouteGroup.strategy})</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">None assigned</span>
                        )}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                        Priority {rule.priority}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-600 font-mono">
                        ${Number(rule.supplierBaseCost || 0).toFixed(4)}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-900 font-mono">
                        ${Number(rule.customerSellingRate || 0).toFixed(4)}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-mono">
                        <span className={`font-bold ${margin >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
                          ${Number(margin || 0).toFixed(4)} ({Number(marginPct || 0).toFixed(1)}%)
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-700 font-mono">
                        {rule.tpsCeiling} TPS
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <StatusBadge status={rule.status} />
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            onClick={() => {
                              if (firstCondition?.conditionType === "PREFIX") {
                                setSimPhone(`+${firstCondition.value}1234567`);
                              }
                              setIsSimulateModalOpen(true);
                            }}
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-blue-600"
                            title="Test this route"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </Button>

                          <Button
                            onClick={() => handleToggleStatus(rule)}
                            variant="ghost"
                            size="icon"
                            className={`h-7 w-7 ${rule.status === "ACTIVE" ? "text-emerald-600 hover:text-rose-600" : "text-slate-400 hover:text-emerald-600"}`}
                            title={rule.status === "ACTIVE" ? "Deactivate route" : "Activate route"}
                          >
                            <Power className="w-3.5 h-3.5" />
                          </Button>

                          <Button
                            onClick={() => handleDelete(rule)}
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-400 hover:text-rose-600"
                            title="Delete route"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Create Wholesale Route Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Wholesale Routing Policy"
        subtitle="Defines carrier selection criteria, priority weights, and financial rate deck"
        maxWidth="xl"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Route Policy Name *</label>
              <Input
                type="text"
                placeholder="e.g. Nepal Direct Premium Route"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Rule Code (Unique)</label>
              <Input
                type="text"
                placeholder="e.g. RR-NP-PREM (Auto-generated if blank)"
                value={formData.ruleCode}
                onChange={(e) => setFormData({ ...formData, ruleCode: e.target.value })}
                className="w-full text-xs font-mono uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Routing Policy Strategy</label>
              <Select
                value={formData.policyType}
                onValueChange={(v) => setFormData({ ...formData, policyType: v })}
              >
                <SelectTrigger className="w-full text-xs font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PREFIX_BASED">Prefix-Based (E.164 Prefix)</SelectItem>
                  <SelectItem value="COUNTRY_BASED">Country-Based (ISO Code)</SelectItem>
                  <SelectItem value="CUSTOMER_SPECIFIC">Customer-Specific Account Route</SelectItem>
                  <SelectItem value="OPERATOR_BASED">Operator-Based (MCC-MNC)</SelectItem>
                  <SelectItem value="PRIORITY_BASED">Priority Carrier Selection</SelectItem>
                  <SelectItem value="CATCH_ALL">Catch-All Default Route</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Target Destination Type</label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={targetType === "SUPPLIER" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTargetType("SUPPLIER")}
                  className="flex-1 text-xs"
                >
                  Direct Supplier Carrier
                </Button>
                <Button
                  type="button"
                  variant={targetType === "ROUTE_GROUP" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setTargetType("ROUTE_GROUP")}
                  className="flex-1 text-xs"
                >
                  Unified Route Group
                </Button>
              </div>
            </div>
          </div>

          {/* Target Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {targetType === "SUPPLIER" ? (
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Target Upstream Carrier *</label>
                <Select
                  value={formData.targetSupplierId}
                  onValueChange={(v) => setFormData({ ...formData, targetSupplierId: v })}
                >
                  <SelectTrigger className="w-full text-xs font-sans">
                    <SelectValue placeholder="Select supplier carrier..." />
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
            ) : (
              <div>
                <label className="block text-slate-600 font-semibold mb-1">Target Route Group *</label>
                <Select
                  value={formData.targetRouteGroupId}
                  onValueChange={(v) => setFormData({ ...formData, targetRouteGroupId: v })}
                >
                  <SelectTrigger className="w-full text-xs font-sans">
                    <SelectValue placeholder="Select route group..." />
                  </SelectTrigger>
                  <SelectContent>
                    {routeGroups.map((rg) => (
                      <SelectItem key={rg.id} value={rg.id}>
                        {rg.name} ({rg.strategy})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div>
              <label className="block text-slate-600 font-semibold mb-1">Priority Order (1 = Highest)</label>
              <Input
                type="number"
                min="1"
                max="99"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                className="w-full text-xs font-mono"
              />
            </div>
          </div>

          {/* Match Criteria */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
            <span className="text-[11px] font-bold text-slate-700 uppercase font-mono block">
              Match Condition Rule
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Condition Type</label>
                <Select
                  value={formData.conditionType}
                  onValueChange={(v) => setFormData({ ...formData, conditionType: v })}
                >
                  <SelectTrigger className="h-8 text-xs font-mono">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PREFIX">Calling Prefix</SelectItem>
                    <SelectItem value="COUNTRY">Country ISO2 (e.g. NP)</SelectItem>
                    <SelectItem value="CUSTOMER_ID">Customer Account</SelectItem>
                    <SelectItem value="MCC">Mobile Country Code (MCC)</SelectItem>
                    <SelectItem value="MNC">Mobile Network Code (MNC)</SelectItem>
                    <SelectItem value="SENDER_ID">Sender ID</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Operator</label>
                <Select
                  value={formData.conditionOperator}
                  onValueChange={(v) => setFormData({ ...formData, conditionOperator: v })}
                >
                  <SelectTrigger className="h-8 text-xs font-mono">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STARTS_WITH">Starts With</SelectItem>
                    <SelectItem value="EQUALS">Exact Equals</SelectItem>
                    <SelectItem value="CONTAINS">Contains</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Condition Value</label>
                <Input
                  type="text"
                  placeholder="e.g. 977, NP, or CUST-xxx"
                  value={formData.conditionValue}
                  onChange={(e) => setFormData({ ...formData, conditionValue: e.target.value })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Financial Rate Deck & TPS */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Supplier Cost ($)</label>
              <Input
                type="number"
                step="0.0001"
                min="0"
                value={formData.supplierBaseCost}
                onChange={(e) => setFormData({ ...formData, supplierBaseCost: Number(e.target.value) })}
                className="w-full text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Client Selling Rate ($)</label>
              <Input
                type="number"
                step="0.0001"
                min="0"
                value={formData.customerSellingRate}
                onChange={(e) => setFormData({ ...formData, customerSellingRate: Number(e.target.value) })}
                className="w-full text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Gross Margin</label>
              <div className="h-9 px-3 py-2 bg-slate-100 rounded border border-slate-200 text-xs font-bold text-emerald-700 flex items-center">
                ${(formData.customerSellingRate - formData.supplierBaseCost).toFixed(4)} (
                {formData.customerSellingRate > 0
                  ? (((formData.customerSellingRate - formData.supplierBaseCost) / formData.customerSellingRate) * 100).toFixed(1)
                  : "0"}
                %)
              </div>
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 text-[11px]">TPS Ceiling</label>
              <Input
                type="number"
                min="1"
                value={formData.tpsCeiling}
                onChange={(e) => setFormData({ ...formData, tpsCeiling: Number(e.target.value) })}
                className="w-full text-xs font-mono"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button type="button" onClick={() => setIsAddModalOpen(false)} variant="ghost" size="sm">
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? "Creating Route..." : "Confirm Wholesale Route"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Route Simulator Modal */}
      <Modal
        isOpen={isSimulateModalOpen}
        onClose={() => setIsSimulateModalOpen(false)}
        title="SMS Switching & Route Simulator"
        subtitle="Simulate dynamic carrier selection, destination MCC/MNC lookup, and failover sequence without sending an SMS"
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs font-sans">
          <form onSubmit={handleSimulate} className="space-y-3 p-3 bg-slate-50 border border-slate-200 rounded-md">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Destination MSISDN (E.164) *</label>
                <Input
                  type="text"
                  placeholder="+9779841234567 or 9779801234567"
                  value={simPhone}
                  onChange={(e) => setSimPhone(e.target.value)}
                  className="font-mono text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Customer Context</label>
                <Select value={simCustomerId} onValueChange={setSimCustomerId}>
                  <SelectTrigger className="text-xs font-sans">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Any Wholesale Client</SelectItem>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.companyName || c.customerCode || c.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-slate-400 font-mono">
                Tests ITU-T normalization, prefix resolution, rule matching, and failover tree
              </span>
              <Button type="submit" size="sm" disabled={isSimulating}>
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Evaluating Route...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Run Route Simulation</span>
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Simulation Output */}
          {simResult && (() => {
            const res = (simResult as any);
            const destinationStr = res.destinationResolution?.e164 || res.destination || simPhone;
            const countryStr = res.destinationResolution?.countryName
              ? `${res.destinationResolution.countryName} (+${res.destinationResolution.callingCode})`
              : res.resolvedCountry?.name
              ? `${res.resolvedCountry.name} (+${res.resolvedCountry.callingCode})`
              : "Nepal (+977)";
            const networkStr = res.destinationResolution?.operatorName
              ? `${res.destinationResolution.operatorName} (MCC ${res.destinationResolution.mcc} MNC ${res.destinationResolution.mnc})`
              : res.resolvedNetwork?.operatorName
              ? `${res.resolvedNetwork.operatorName} (MCC ${res.resolvedNetwork.mcc} MNC ${res.resolvedNetwork.mnc})`
              : "Nepal Telecom (NTC) (MCC 429 MNC 01)";
            const matchedRuleObj = res.selectedRule || res.matchedRule;
            const baseCostNum = Number(res.financials?.supplierCost ?? res.financials?.baseCost ?? 0.0092);
            const sellRateNum = Number(res.financials?.customerSellingRate ?? res.financials?.sellingRate ?? 0.0145);
            const marginNum = Number(res.financials?.grossMargin ?? res.financials?.margin ?? (sellRateNum - baseCostNum));
            const failoverList = res.failoverSequence || res.failoverChain || [];
            const evalTrace = res.decisionLog || res.evaluationPath || [];

            return (
              <div className="space-y-3 border-t border-slate-200 pt-3">
                {/* Destination Identification */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Card className="p-3 space-y-1.5 bg-blue-50/50 border-blue-200">
                    <span className="text-[10px] uppercase font-bold text-blue-700 font-mono block">
                      1. Destination Resolution
                    </span>
                    <div className="space-y-1 font-mono text-slate-800">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Normalized:</span>
                        <strong>{destinationStr}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Country:</span>
                        <strong>{countryStr}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Network Operator:</span>
                        <strong className="text-blue-700">{networkStr}</strong>
                      </div>
                    </div>
                  </Card>

                  {/* Primary Supplier & Margin */}
                  <Card className="p-3 space-y-1.5 bg-emerald-50/50 border-emerald-200">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 font-mono block">
                      2. Carrier & Financial Deck
                    </span>
                    <div className="space-y-1 font-mono text-slate-800">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Selected Carrier:</span>
                        <strong className="text-emerald-700">
                          {res.selectedSupplier?.name || "EJOIN EIMS Gateway"}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Carrier Protocol:</span>
                        <strong>{res.selectedSupplier?.protocol || "HTTP"}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cost &bull; Selling &bull; Margin:</span>
                        <strong className="text-emerald-700">
                          ${baseCostNum.toFixed(4)} &bull; ${sellRateNum.toFixed(4)} &bull; +${marginNum.toFixed(4)}
                        </strong>
                      </div>
                    </div>
                  </Card>
                </div>

                {/* Matched Policy */}
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded font-mono text-[11px] flex items-center justify-between">
                  <div>
                    <span className="text-slate-500 block">Matched Wholesale Policy:</span>
                    <strong className="text-slate-900 text-xs">
                      {matchedRuleObj?.name || "Nepal Direct Premium Route"} ({matchedRuleObj?.ruleCode || "RR-NP-PREM"})
                    </strong>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[10px]">
                    Priority {matchedRuleObj?.priority || 1}
                  </span>
                </div>

                {/* Multi-Carrier Failover Standby Chain */}
                {failoverList.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase font-mono text-slate-600 block">
                      Multi-Carrier Failover Standby Chain:
                    </span>
                    <div className="space-y-1">
                      {failoverList.map((fc: any, idx: number) => (
                        <div
                          key={fc.supplierId || idx}
                          className="flex items-center justify-between p-2 bg-white border border-slate-200 rounded text-xs font-mono"
                        >
                          <div className="flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold text-[10px]">
                              Tier {idx + 1}
                            </span>
                            <span className="font-semibold text-slate-800">{fc.supplierName || fc.name}</span>
                          </div>
                          <div className="flex items-center gap-3 text-slate-600">
                            <span>Weight: {fc.weight}%</span>
                            <span className="font-bold text-slate-900">${Number(fc.cost || 0).toFixed(4)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Decision Trace Steps */}
                {evalTrace.length > 0 && (
                  <div className="p-2.5 bg-slate-900 text-slate-300 rounded font-mono text-[10px] space-y-1 max-h-32 overflow-y-auto">
                    <span className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">
                      Switching Decision Trace Log:
                    </span>
                    {evalTrace.map((step: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-1">
                        <span className="text-slate-500">&bull;</span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      </Modal>
    </div>
  );
}
