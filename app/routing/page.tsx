"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import {
  Share2,
  Plus,
  Search,
  RefreshCw,
  Play,
  Trash2,
  Power,
  Pencil,
  Info,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import {
  routingApi,
  operatorMasterApi,
  OperatorMasterCountry,
  OperatorMasterNetwork,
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
import {
  OperatorMccMncRules,
  OperatorRuleRow,
  isoToFlag,
  validateOperatorRules,
} from "@/components/switching/operator-mcc-mnc-rules";
import { useTableQueryState, PaginationMeta } from "@/hooks/use-table-query-state";
import { DataTableToolbar, DataTablePagination, SortableHeader, DataTableLoading, DataTableEmptyState } from "@/components/data-table";

const DEFAULT_FORM_DATA = {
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
};

export default function RoutingPage() {
  const [rules, setRules] = useState<RoutingRuleRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [routeGroups, setRouteGroups] = useState<RouteGroupRecord[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; companyName?: string; customerCode?: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 25,
    totalRecords: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const {
    search,
    sortBy,
    sortOrder,
    filters,
    queryParams,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch,
    setFilter,
    toggleSort,
    clearAll,
    nextAbortSignal,
  } = useTableQueryState({
    defaultLimit: 25,
    defaultSortBy: "priority",
    defaultSortOrder: "asc",
    filterKeys: ["status", "policyType"],
  });

  // Create / Edit Modal
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RoutingRuleRecord | null>(null);
  const [isSimulateModalOpen, setIsSimulateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [targetType, setTargetType] = useState<"SUPPLIER" | "ROUTE_GROUP">("SUPPLIER");
  const [formData, setFormData] = useState(DEFAULT_FORM_DATA);
  const [selectedOperatorCountryId, setSelectedOperatorCountryId] = useState<string>("");
  const [operatorRows, setOperatorRows] = useState<OperatorRuleRow[]>([]);
  const [operatorRowErrors, setOperatorRowErrors] = useState<Record<string, string>>({});

  // Simulator State
  const [simPhone, setSimPhone] = useState("+9779841234567");
  const [simCustomerId, setSimCustomerId] = useState<string>("ALL");
  const [simSenderId, setSimSenderId] = useState("");
  const [simMcc, setSimMcc] = useState("");
  const [simMnc, setSimMnc] = useState("");
  const [simCountry, setSimCountry] = useState("");
  const [simOperatorName, setSimOperatorName] = useState("");
  const [masterCountries, setMasterCountries] = useState<OperatorMasterCountry[]>([]);
  const [simCountryId, setSimCountryId] = useState<string>("NONE");
  const [simOperators, setSimOperators] = useState<OperatorMasterNetwork[]>([]);
  const [simOperatorId, setSimOperatorId] = useState<string>("NONE");
  const [isSimulating, setIsSimulating] = useState(false);
  const [simResult, setSimResult] = useState<RouteSimulateResponse | null>(null);

  // Load Reference Data once
  useEffect(() => {
    Promise.allSettled([
      suppliersApi.list(),
      routeGroupsApi.list(),
      customersApi.list(),
    ]).then(([suppliersRes, groupsRes, customersRes]) => {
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
    });
  }, []);

  // Load Paginated Routing Rules from Backend
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const signal = nextAbortSignal();
      const rulesRes = await routingApi.list(queryParams, undefined, signal);
      if (rulesRes.success) {
        setRules(rulesRes.data || []);
        if (rulesRes.pagination) setPagination(rulesRes.pagination);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        toast.error(err?.message || "Failed to load routing data");
      }
    } finally {
      setLoading(false);
    }
  }, [queryParams, nextAbortSignal]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if ((isSimulateModalOpen || isPolicyModalOpen) && masterCountries.length === 0) {
      operatorMasterApi.listCountries().then((res) => {
        if (res.success && res.data) setMasterCountries(res.data);
      }).catch(() => {});
    }
  }, [isSimulateModalOpen, isPolicyModalOpen, masterCountries.length]);

  // Set default target supplier when suppliers load
  useEffect(() => {
    if (!editingRule) {
      if (suppliers.length > 0 && !formData.targetSupplierId) {
        setFormData((prev) => ({ ...prev, targetSupplierId: suppliers[0].id }));
      }
      if (routeGroups.length > 0 && !formData.targetRouteGroupId) {
        setFormData((prev) => ({ ...prev, targetRouteGroupId: routeGroups[0].id }));
      }
    }
  }, [suppliers, routeGroups, formData.targetSupplierId, formData.targetRouteGroupId, editingRule]);

  const openCreateModal = () => {
    setEditingRule(null);
    setTargetType("SUPPLIER");
    setFormData({
      ...DEFAULT_FORM_DATA,
      targetSupplierId: suppliers[0]?.id || "",
      targetRouteGroupId: routeGroups[0]?.id || "",
    });
    setSelectedOperatorCountryId("");
    setOperatorRows([]);
    setOperatorRowErrors({});
    setIsPolicyModalOpen(true);
  };

  const openEditModal = (rule: RoutingRuleRecord) => {
    setEditingRule(rule);
    setTargetType(rule.targetRouteGroupId ? "ROUTE_GROUP" : "SUPPLIER");

    const firstCond = rule.conditions?.[0];
    setFormData({
      ruleCode: rule.ruleCode,
      name: rule.name,
      description: rule.description || "",
      policyType: rule.policyType,
      targetSupplierId: rule.targetSupplierId || suppliers[0]?.id || "",
      targetRouteGroupId: rule.targetRouteGroupId || routeGroups[0]?.id || "",
      priority: rule.priority,
      supplierBaseCost: Number(rule.supplierBaseCost ?? 0.0092),
      customerSellingRate: Number(rule.customerSellingRate ?? 0.0145),
      currency: rule.currency || "USD",
      tpsCeiling: rule.tpsCeiling || 250,
      conditionType: firstCond?.conditionType || (rule.policyType === "COUNTRY_BASED" ? "COUNTRY" : "PREFIX"),
      conditionOperator: firstCond?.operator || "EQUALS",
      conditionValue: firstCond?.value || "",
    });

    if (rule.policyType === "OPERATOR_BASED" && rule.conditions?.length > 0) {
      const firstOp = rule.conditions[0]!;
      setSelectedOperatorCountryId(firstOp.mobileCountryId || (firstOp.mobileNetworkId ? "SHARED" : ""));
      setOperatorRows(
        rule.conditions.map((c, idx) => ({
          localId: c.id || `op-edit-${idx}`,
          id: c.id,
          mobileNetworkId: c.mobileNetworkId || "",
          mobileCountryId: c.mobileCountryId || null,
          countryName: c.country || "Selected Country",
          mcc: c.mccSnapshot || c.mcc || "",
          mnc: c.mncSnapshot || c.mnc || "",
          operatorName: c.operatorNameSnapshot || c.operatorName || "",
          matchMode: (c.matchMode === "MCC_ONLY" ? "MCC_ONLY" : "EXACT_MCC_MNC") as "EXACT_MCC_MNC" | "MCC_ONLY",
          priority: c.priority ?? idx + 1,
          isActive: c.isActive !== false,
        }))
      );
    } else {
      setSelectedOperatorCountryId("");
      setOperatorRows([]);
    }
    setOperatorRowErrors({});
    setIsPolicyModalOpen(true);
  };

  const handlePolicyTypeChange = (newPolicyType: string) => {
    let defaultCondType = formData.conditionType;
    let defaultCondOp = formData.conditionOperator;
    let defaultCondVal = formData.conditionValue;

    if (newPolicyType === "PREFIX_BASED") {
      defaultCondType = "PREFIX";
      defaultCondOp = "STARTS_WITH";
      if (!defaultCondVal) defaultCondVal = "880";
    } else if (newPolicyType === "COUNTRY_BASED") {
      defaultCondType = "COUNTRY";
      defaultCondOp = "EQUALS";
      if (!defaultCondVal || /^[0-9]+$/.test(defaultCondVal)) defaultCondVal = "BD";
    } else if (newPolicyType === "CUSTOMER_SPECIFIC") {
      defaultCondType = "CUSTOMER_ID";
      defaultCondOp = "EQUALS";
      defaultCondVal = customers[0]?.id || "";
    }

    setFormData((prev) => ({
      ...prev,
      policyType: newPolicyType,
      conditionType: defaultCondType,
      conditionOperator: defaultCondOp,
      conditionValue: defaultCondVal,
    }));
    setOperatorRowErrors({});
  };

  const filteredRules = rules;

  // Handle Create or Update Rule
  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error("Please enter a route policy name");
      return;
    }

    let conditionsPayload: any[] = [];

    if (formData.policyType === "OPERATOR_BASED") {
      const validation = validateOperatorRules(operatorRows);
      setOperatorRowErrors(validation.rowErrors);
      if (!validation.valid) {
        toast.error(validation.summaryError || "Please fix MCC/MNC validation errors");
        return;
      }
      conditionsPayload = operatorRows.map((row) => ({
        conditionType: "OPERATOR_MCC_MNC",
        mobileNetworkId: row.mobileNetworkId || undefined,
        mobileCountryId: row.mobileCountryId,
        ...(row.mobileNetworkId ? {} : { mcc: row.mcc.trim(), mnc: row.matchMode === "EXACT_MCC_MNC" ? row.mnc.trim() : null }),
        matchMode: row.matchMode,
        priority: Number(row.priority) || 1,
        isEnabled: row.isActive,
      }));
    } else if (formData.policyType === "CATCH_ALL" || formData.policyType === "PRIORITY_BASED") {
      conditionsPayload = [];
    } else {
      if (!formData.conditionValue.trim()) {
        toast.error("Please enter a match condition value");
        return;
      }
      conditionsPayload = [
        {
          conditionType: formData.conditionType,
          operator: formData.conditionOperator,
          value: formData.conditionValue.trim(),
          logicGate: "AND",
        },
      ];
    }

    setIsSubmitting(true);
    try {
      const basePayload: any = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        policyType: formData.policyType,
        targetSupplierId: targetType === "SUPPLIER" ? formData.targetSupplierId || null : null,
        targetRouteGroupId: targetType === "ROUTE_GROUP" ? formData.targetRouteGroupId || null : null,
        priority: Number(formData.priority) || 1,
        supplierBaseCost: Number(formData.supplierBaseCost) || 0.009,
        customerSellingRate: Number(formData.customerSellingRate) || 0.014,
        currency: formData.currency || "USD",
        tpsCeiling: Number(formData.tpsCeiling) || 200,
        conditions: conditionsPayload,
      };

      if (editingRule) {
        const res = await routingApi.update(editingRule.id, basePayload);
        if (res.success) {
          toast.success(`Routing policy '${formData.name}' updated successfully!`);
          setIsPolicyModalOpen(false);
          setEditingRule(null);
          loadData();
        }
      } else {
        const ruleCode =
          formData.ruleCode.trim() ||
          `RR-${formData.name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)}-${Math.floor(Math.random() * 900 + 100)}`;
        const res = await routingApi.create({ ...basePayload, ruleCode });
        if (res.success) {
          toast.success(`Routing policy '${formData.name}' created successfully!`);
          setIsPolicyModalOpen(false);
          loadData();
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to save routing rule");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Status Toggle
  const handleToggleStatus = async (rule: RoutingRuleRecord) => {
    const nextStatus = rule.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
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

    const cleanMcc = simMcc.trim();
    const cleanMnc = simMnc.trim();
    if (cleanMcc && !/^[0-9]{3}$/.test(cleanMcc)) {
      toast.error("Simulation MCC must be exactly 3 digits (e.g. 470)");
      return;
    }
    if (cleanMnc && !/^[0-9]{2,3}$/.test(cleanMnc)) {
      toast.error("Simulation MNC must be 2 or 3 digits (e.g. 01)");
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
        mcc: cleanMcc || undefined,
        mnc: cleanMnc || undefined,
        country: simCountry.trim() || undefined,
        operatorName: simOperatorName.trim() || undefined,
      });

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
            Configure operator MCC/MNC routing, prefix routing, lowest cost routing (LCR), and supplier priorities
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
            <Link href="/operator-master">
              <span>Operator Master DB</span>
            </Link>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/route-groups">
              <Share2 className="w-3.5 h-3.5" />
              <span>Route Groups</span>
            </Link>
          </Button>

          <Button onClick={openCreateModal} size="sm">
            <Plus className="w-3.5 h-3.5" />
            <span>Create Route</span>
          </Button>
        </div>
      </div>

      {/* Rules Table */}
      <Card className="overflow-hidden">
        <DataTableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by route, supplier, prefix, MCC/MNC..."
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearAll}
          actions={
            <Button
              onClick={loadData}
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:text-slate-900"
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          }
        >
          <Select value={filters.status || "ALL"} onValueChange={(v) => setFilter("status", v)}>
            <SelectTrigger className="h-9 w-[140px] text-xs font-mono">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active Only</SelectItem>
              <SelectItem value="DISABLED">Disabled Only</SelectItem>
              <SelectItem value="SUSPENDED">Suspended Only</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filters.policyType || "ALL"} onValueChange={(v) => setFilter("policyType", v)}>
            <SelectTrigger className="h-9 w-[170px] text-xs font-mono">
              <SelectValue placeholder="All Policy Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Policy Types</SelectItem>
              <SelectItem value="PREFIX_BASED">Prefix Based</SelectItem>
              <SelectItem value="COUNTRY_BASED">Country Based</SelectItem>
              <SelectItem value="OPERATOR_BASED">Operator MCC/MNC</SelectItem>
              <SelectItem value="CUSTOMER_SPECIFIC">Customer Specific</SelectItem>
              <SelectItem value="DEFAULT_CATCHALL">Catch-All</SelectItem>
            </SelectContent>
          </Select>
        </DataTableToolbar>

        {loading ? (
          <DataTableLoading rows={6} />
        ) : filteredRules.length === 0 ? (
          <DataTableEmptyState
            title="No Wholesale Routing Rules Found"
            description={
              hasActiveFilters
                ? "No routes match your search or status filters."
                : "Configure your first carrier routing policy to begin switching SMS traffic."
            }
            action={
              !hasActiveFilters ? (
                <Button onClick={openCreateModal} size="sm">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create Wholesale Route</span>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <Table className="w-full text-xs text-left font-mono text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Route ID & Name" column="name" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">Policy Type</TableHead>
                    <TableHead className="py-2.5 px-3">Match Conditions</TableHead>
                    <TableHead className="py-2.5 px-3 font-sans">Target Upstream Carrier / Group</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Priority" column="priority" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3">Base Cost</TableHead>
                    <TableHead className="py-2.5 px-3">Client Rate</TableHead>
                    <TableHead className="py-2.5 px-3">Gross Margin</TableHead>
                    <TableHead className="py-2.5 px-3">TPS</TableHead>
                    <TableHead className="py-2.5 px-3">
                      <SortableHeader label="Status" column="status" sortBy={sortBy} sortOrder={sortOrder} onSort={toggleSort} />
                    </TableHead>
                    <TableHead className="py-2.5 px-3 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredRules.map((rule) => {
                  const { margin, marginPct } = calculateMargin(rule.supplierBaseCost, rule.customerSellingRate);
                  const firstCondition = rule.conditions[0];

                  return (
                    <TableRow key={rule.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="py-2.5 px-3 font-sans">
                        <strong className="text-slate-900 block text-xs">{rule.name}</strong>
                        <span className="text-[10px] text-slate-400 font-mono tracking-tight">{rule.ruleCode}</span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-200">
                          {rule.policyType.replace(/_/g, " ")}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                        {rule.policyType === "OPERATOR_BASED" && rule.conditions.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {rule.conditions.map((c) => (
                              <span
                                key={c.id}
                                className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-mono text-slate-800"
                              >
                                {c.mcc}/{c.matchMode === "MCC_ONLY" ? "*" : c.mnc}
                                {c.operatorName ? ` (${c.operatorName})` : ""}
                              </span>
                            ))}
                          </div>
                        ) : firstCondition ? (
                          `${firstCondition.conditionType}: ${firstCondition.value}${
                            firstCondition.operator === "STARTS_WITH" ? "*" : ""
                          }`
                        ) : (
                          "Catch-All (All Traffic)"
                        )}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans">
                        {rule.targetSupplier ? (
                          <div>
                            <span className="font-semibold text-blue-600 block">{rule.targetSupplier.name}</span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {rule.targetSupplier.protocol} Direct
                            </span>
                          </div>
                        ) : rule.targetRouteGroup ? (
                          <div>
                            <span className="font-semibold text-purple-600 block">{rule.targetRouteGroup.name}</span>
                            <span className="text-[10px] text-purple-500 font-mono">
                              Route Group ({rule.targetRouteGroup.strategy})
                            </span>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">None assigned</span>
                        )}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-900">Priority {rule.priority}</TableCell>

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

                      <TableCell className="py-2.5 px-3 text-slate-700 font-mono">{rule.tpsCeiling} TPS</TableCell>

                      <TableCell className="py-2.5 px-3">
                        <StatusBadge status={rule.status} />
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            onClick={() => {
                              if (rule.policyType === "OPERATOR_BASED" && firstCondition?.mcc) {
                                setSimMcc(firstCondition.mcc);
                                setSimMnc(firstCondition.mnc || "");
                                setSimCountry(firstCondition.country || "");
                                setSimOperatorName(firstCondition.operatorName || "");
                              } else if (firstCondition?.conditionType === "PREFIX") {
                                setSimPhone(`+${firstCondition.value}1234567`);
                                setSimMcc("");
                                setSimMnc("");
                              }
                              setIsSimulateModalOpen(true);
                            }}
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-blue-600"
                            title="Simulate this route"
                          >
                            <Play className="w-3.5 h-3.5" />
                          </Button>

                          <Button
                            onClick={() => openEditModal(rule)}
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-500 hover:text-blue-600"
                            title="Edit route"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>

                          <Button
                            onClick={() => handleToggleStatus(rule)}
                            variant="ghost"
                            size="icon"
                            className={`h-7 w-7 ${
                              rule.status === "ACTIVE"
                                ? "text-emerald-600 hover:text-rose-600"
                                : "text-slate-400 hover:text-emerald-600"
                            }`}
                            title={rule.status === "ACTIVE" ? "Disable route" : "Activate route"}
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
          <DataTablePagination
            pagination={pagination}
            onPageChange={setPage}
            onLimitChange={setLimit}
          />
          </>
        )}
      </Card>

      {/* Create / Edit Wholesale Route Modal */}
      <Modal
        isOpen={isPolicyModalOpen}
        onClose={() => {
          setIsPolicyModalOpen(false);
          setEditingRule(null);
        }}
        title={editingRule ? `Edit Wholesale Routing Policy (${editingRule.ruleCode})` : "Create Wholesale Routing Policy"}
        subtitle="Defines carrier selection criteria, priority weights, and financial rate deck"
        maxWidth="2xl"
      >
        <form onSubmit={handleSavePolicy} className="space-y-4 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Route Policy Name *</label>
              <Input
                type="text"
                placeholder="e.g. Bangladesh Grameenphone Direct"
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
                placeholder="e.g. RR-BD-GP (Auto-generated if blank)"
                value={formData.ruleCode}
                disabled={Boolean(editingRule)}
                onChange={(e) => setFormData({ ...formData, ruleCode: e.target.value })}
                className="w-full text-xs font-mono uppercase disabled:bg-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Routing Policy Strategy</label>
              <Select value={formData.policyType} onValueChange={handlePolicyTypeChange}>
                <SelectTrigger className="w-full text-xs font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PREFIX_BASED">Prefix-Based (E.164 Prefix)</SelectItem>
                  <SelectItem value="COUNTRY_BASED">Country-Based (ISO Code)</SelectItem>
                  <SelectItem value="OPERATOR_BASED">Operator-Based (MCC-MNC)</SelectItem>
                  <SelectItem value="CUSTOMER_SPECIFIC">Customer-Specific Account Route</SelectItem>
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
              <label className="block text-slate-600 font-semibold mb-1">Policy Priority Order (1 = Highest)</label>
              <Input
                type="number"
                min="1"
                max="999"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: Number(e.target.value) })}
                className="w-full text-xs font-mono"
              />
            </div>
          </div>

          {/* Conditional Strategy-Specific Configuration */}
          {formData.policyType === "OPERATOR_BASED" ? (
            <OperatorMccMncRules
              selectedCountryId={selectedOperatorCountryId}
              onCountryChange={setSelectedOperatorCountryId}
              rows={operatorRows}
              onChange={(nextRows) => {
                setOperatorRows(nextRows);
                if (Object.keys(operatorRowErrors).length > 0) {
                  setOperatorRowErrors(validateOperatorRules(nextRows).rowErrors);
                }
              }}
              rowErrors={operatorRowErrors}
            />
          ) : formData.policyType === "PREFIX_BASED" ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase font-mono block">
                Calling Prefix Configuration
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Match Operator</label>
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
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Calling Prefix *</label>
                  <Input
                    type="text"
                    placeholder="e.g. 880 or 977"
                    value={formData.conditionValue}
                    onChange={(e) => setFormData({ ...formData, conditionValue: e.target.value })}
                    className="h-8 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          ) : formData.policyType === "COUNTRY_BASED" ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase font-mono block">
                Country-Based Configuration
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Country ISO2 Code *</label>
                  <Input
                    type="text"
                    placeholder="e.g. BD, NP, IN"
                    value={formData.conditionValue}
                    onChange={(e) => setFormData({ ...formData, conditionValue: e.target.value.toUpperCase() })}
                    className="h-8 text-xs font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 mb-0.5">Quick Select Country</label>
                  <Select
                    value={
                      masterCountries.some((c) => c.iso2 === formData.conditionValue.toUpperCase())
                        ? formData.conditionValue.toUpperCase()
                        : "CUSTOM"
                    }
                    onValueChange={(v) => {
                      if (v !== "CUSTOM") setFormData({ ...formData, conditionType: "COUNTRY", conditionValue: v });
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Choose country..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CUSTOM">Custom ISO Code</SelectItem>
                      {masterCountries.map((c) => (
                        <SelectItem key={c.iso2} value={c.iso2}>
                          {isoToFlag(c.iso2)} {c.countryName} ({c.iso2})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          ) : formData.policyType === "CUSTOMER_SPECIFIC" ? (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase font-mono block">
                Customer Account Binding
              </span>
              <div>
                <label className="block text-[11px] text-slate-500 mb-0.5">Customer Account *</label>
                <Select
                  value={formData.conditionValue}
                  onValueChange={(v) =>
                    setFormData({ ...formData, conditionType: "CUSTOMER_ID", conditionOperator: "EQUALS", conditionValue: v })
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue placeholder="Select customer..." />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.companyName || c.customerCode || c.id}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-md flex items-center gap-2 text-[11px] text-slate-600">
              <Info className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                {formData.policyType === "CATCH_ALL"
                  ? "Catch-All Default Route matches any traffic that did not match higher-priority specific policies."
                  : "Priority Carrier Selection evaluates this policy solely by its priority order."}
              </span>
            </div>
          )}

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
            <Button
              type="button"
              onClick={() => {
                setIsPolicyModalOpen(false);
                setEditingRule(null);
              }}
              variant="ghost"
              size="sm"
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting
                ? editingRule
                  ? "Updating Route..."
                  : "Creating Route..."
                : editingRule
                ? "Save Route Changes"
                : "Confirm Wholesale Route"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Route Simulator Modal */}
      <Modal
        isOpen={isSimulateModalOpen}
        onClose={() => setIsSimulateModalOpen(false)}
        title="SMS Switching & Route Simulator"
        subtitle="Simulate carrier selection with optional manual MCC/MNC network metadata without sending an SMS"
        maxWidth="xl"
      >
        <div className="space-y-4 text-xs font-sans">
          <form onSubmit={handleSimulate} className="space-y-3 p-3 bg-slate-50 border border-slate-200 rounded-md">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="sm:col-span-2">
                <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Destination MSISDN (E.164) *</label>
                <Input
                  type="text"
                  placeholder="+8801712345678 or +9779841234567"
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

            {/* Manual Simulation MCC/MNC Metadata */}
            <div className="p-2.5 bg-white border border-slate-200 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-slate-700 uppercase">
                  Simulation Network Metadata (Country-First Operator or Manual MCC / MNC)
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                  SIMULATION METADATA ONLY
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Select Country (Master DB)</label>
                  <Select
                    value={simCountryId}
                    onValueChange={async (val) => {
                      setSimCountryId(val);
                      setSimOperatorId("NONE");
                      if (val === "NONE") {
                        setSimOperators([]);
                        return;
                      }
                      const cObj = masterCountries.find((c) => c.id === val);
                      setSimCountry(cObj ? cObj.iso2 : "");
                      try {
                        const opRes = await operatorMasterApi.getCountryOperators(val, { limit: 200 });
                        if (opRes.success && opRes.data) setSimOperators(opRes.data.operators || []);
                      } catch {}
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Choose country..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">Manual / No Country</SelectItem>
                      {masterCountries.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {isoToFlag(c.iso2)} {c.countryName} ({c.iso2}) &bull; MCC {c.mcc}
                        </SelectItem>
                      ))}
                      <SelectItem value="SHARED">🌐 Shared International (MCC 901)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Select Operator (Populates MCC/MNC)</label>
                  <Select
                    value={simOperatorId}
                    disabled={simCountryId === "NONE" || simOperators.length === 0}
                    onValueChange={(val) => {
                      setSimOperatorId(val);
                      const op = simOperators.find((o) => o.id === val);
                      if (op) {
                        setSimMcc(op.mcc);
                        setSimMnc(op.mnc);
                        setSimOperatorName(op.operatorName);
                      }
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Choose operator..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">None selected</SelectItem>
                      {simOperators.map((op) => (
                        <SelectItem key={op.id} value={op.id}>
                          {op.operatorName} ({op.mcc}/{op.mnc})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Destination MCC</label>
                  <Input
                    type="text"
                    maxLength={3}
                    placeholder="470"
                    value={simMcc}
                    onChange={(e) => setSimMcc(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Destination MNC</label>
                  <Input
                    type="text"
                    maxLength={3}
                    placeholder="01"
                    value={simMnc}
                    onChange={(e) => setSimMnc(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Country (Optional)</label>
                  <Input
                    type="text"
                    placeholder="BD or Bangladesh"
                    value={simCountry}
                    onChange={(e) => setSimCountry(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-0.5">Operator (Optional)</label>
                  <Input
                    type="text"
                    placeholder="Grameenphone"
                    value={simOperatorName}
                    onChange={(e) => setSimOperatorName(e.target.value)}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[10px] text-slate-400 font-mono">
                Evaluates live backend routing engine without storing simulated metadata as live HLR data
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
            const res = simResult as any;
            const destinationStr = res.destinationResolution?.e164 || simPhone;
            const countryStr = res.destinationResolution?.countryName
              ? `${res.destinationResolution.countryName} (+${res.destinationResolution.callingCode})`
              : "Unknown";
            const matchedRuleObj = res.selectedRule;
            const matchedCondObj = res.matchedCondition;
            const baseCostNum = Number(res.financials?.supplierCost ?? 0);
            const sellRateNum = Number(res.financials?.customerSellingRate ?? 0);
            const marginNum = Number(res.financials?.grossMargin ?? sellRateNum - baseCostNum);
            const nonMatching = res.nonMatchingReasons || [];

            return (
              <div className="space-y-3 border-t border-slate-200 pt-3">
                {/* Summary Banner */}
                <div
                  className={`p-2.5 rounded border flex items-center justify-between text-xs font-mono ${
                    res.simulationStatus === "SUCCESS"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-900"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {res.simulationStatus === "SUCCESS" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{res.matchReason}</span>
                  </div>
                  <span className="px-1.5 py-0.5 rounded bg-white/80 text-[10px] font-bold border">
                    Source: {res.metadataSource || "NONE"}
                  </span>
                </div>

                {/* Destination & Carrier Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Card className="p-3 space-y-1.5 bg-blue-50/50 border-blue-200">
                    <span className="text-[10px] uppercase font-bold text-blue-700 font-mono block">
                      1. Destination & Network Metadata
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
                        <span className="text-slate-500">Metadata Status:</span>
                        <strong>{res.metadataStatus || "PREFIX_ESTIMATE"}</strong>
                      </div>
                      {matchedCondObj && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Matched MCC/MNC:</span>
                          <strong className="text-blue-700">
                            {matchedCondObj.mcc}/{matchedCondObj.mnc || "*"} ({matchedCondObj.matchMode})
                          </strong>
                        </div>
                      )}
                    </div>
                  </Card>

                  <Card className="p-3 space-y-1.5 bg-emerald-50/50 border-emerald-200">
                    <span className="text-[10px] uppercase font-bold text-emerald-700 font-mono block">
                      2. Carrier & Financial Deck
                    </span>
                    <div className="space-y-1 font-mono text-slate-800">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Selected Carrier:</span>
                        <strong className="text-emerald-700">
                          {res.selectedSupplier?.name || "None Selected"}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Selected Policy:</span>
                        <strong>
                          {matchedRuleObj ? `${matchedRuleObj.name} (P${matchedRuleObj.priority})` : "None"}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Cost &bull; Sell &bull; Margin:</span>
                        <strong className="text-emerald-700">
                          ${baseCostNum.toFixed(4)} &bull; ${sellRateNum.toFixed(4)} &bull; +${marginNum.toFixed(4)}
                        </strong>
                      </div>
                      {matchedCondObj && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Condition Priority:</span>
                          <strong>#{matchedCondObj.priority}</strong>
                        </div>
                      )}
                    </div>
                  </Card>
                </div>

                {/* Fallback Notice */}
                {res.fallbackUsed && res.fallbackReason && (
                  <div className="p-2 bg-amber-50 border border-amber-200 rounded font-mono text-[11px] text-amber-800">
                    <strong>Fallback Route Used:</strong> {res.fallbackReason}
                  </div>
                )}

                {/* Non-matching reasons diagnostic */}
                {nonMatching.length > 0 && (
                  <div className="p-2.5 bg-slate-900 text-slate-300 rounded font-mono text-[10px] space-y-1 max-h-36 overflow-y-auto">
                    <span className="text-slate-400 font-bold block uppercase tracking-wider text-[9px]">
                      Why Other Policies Did Not Match ({nonMatching.length}):
                    </span>
                    {nonMatching.map((nm: any) => (
                      <div key={nm.ruleId} className="flex items-start gap-1.5">
                        <span className="text-slate-500">&bull;</span>
                        <span>
                          <strong className="text-slate-100">{nm.ruleCode}</strong> ({nm.policyType}, P{nm.priority}):{" "}
                          {nm.reason}
                        </span>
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
