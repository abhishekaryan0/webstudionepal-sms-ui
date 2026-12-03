"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ShieldAlert,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Lock,
  Globe,
  Radio,
  RefreshCw,
  AlertTriangle,
  Loader2,
  Server,
  Layers,
  Edit,
  ShieldCheck,
  ShieldX,
  History,
  Sliders,
  Filter,
  Info,
} from "lucide-react";
import {
  ipWhitelistApi,
  customersApi,
  type CustomerIpWhitelistRecord,
  type SecuritySummary,
  type CustomerIpAccessLogRecord,
  type CustomerRecord,
  type CustomerIpSecurityOverview,
  ApiClientError,
} from "@/lib/api-client";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDateTime } from "@/lib/utils";

function IpWhitelistContent() {
  const searchParams = useSearchParams();
  const initialCustomerId = searchParams.get("customerId") || "";
  const initialAction = searchParams.get("action") || "";

  // Tabs: 'rules' | 'policies' | 'logs'
  const [activeTab, setActiveTab] = useState<"rules" | "policies" | "logs">("rules");

  // Data states
  const [rules, setRules] = useState<CustomerIpWhitelistRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [summary, setSummary] = useState<SecuritySummary | null>(null);
  const [logs, setLogs] = useState<CustomerIpAccessLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters for Rules
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [protocolFilter, setProtocolFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState(initialCustomerId || "ALL");

  // Filters for Access Logs
  const [logDecisionFilter, setLogDecisionFilter] = useState("ALL");
  const [logProtocolFilter, setLogProtocolFilter] = useState("ALL");
  const [logSearchTerm, setLogSearchTerm] = useState("");

  // Add Rule Modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(initialAction === "add");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    customerId: initialCustomerId,
    ipAddress: "",
    targetProtocol: "BOTH" as "HTTP_API" | "SMPP" | "BOTH",
    description: "",
    status: "ACTIVE" as "ACTIVE" | "DISABLED",
    expiresAt: "",
  });

  // Edit Rule Modal
  const [editingRule, setEditingRule] = useState<CustomerIpWhitelistRecord | null>(null);
  const [editFormData, setEditFormData] = useState({
    targetProtocol: "BOTH" as "HTTP_API" | "SMPP" | "BOTH",
    description: "",
    status: "ACTIVE" as "ACTIVE" | "DISABLED" | "EXPIRED",
    expiresAt: "",
  });

  // Customer Policy Modal
  const [selectedCustomerPolicy, setSelectedCustomerPolicy] =
    useState<CustomerIpSecurityOverview | null>(null);
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [policyForm, setPolicyForm] = useState({
    httpApiWhitelistEnabled: false,
    smppWhitelistEnabled: false,
    defaultAction: "DENY" as "DENY" | "ALLOW",
  });
  const [isSavingPolicy, setIsSavingPolicy] = useState(false);

  // Load all initial data
  const fetchData = useCallback(async () => {
    try {
      const [rulesRes, summaryRes, customersRes] = await Promise.all([
        ipWhitelistApi.list({
          status: statusFilter,
          protocol: protocolFilter,
          search: searchTerm.trim() || undefined,
          customerId: customerFilter === "ALL" ? undefined : customerFilter,
        }),
        ipWhitelistApi.getSecuritySummary(),
        customersApi.list({ limit: 100 }),
      ]);

      if (rulesRes.success && rulesRes.data) {
        setRules(rulesRes.data);
      }
      if (summaryRes.success && summaryRes.data) {
        setSummary(summaryRes.data);
      }
      if (customersRes.data) {
        const rawCustData = customersRes.data as any;
        const custList: CustomerRecord[] =
          rawCustData.items ||
          rawCustData.customers ||
          (Array.isArray(rawCustData) ? rawCustData : []);
        setCustomers(custList);
        if (custList.length > 0) {
          setFormData((prev) => ({
            ...prev,
            customerId: prev.customerId || custList[0].id,
          }));
        }
      }
    } catch (err: any) {
      console.error("Failed to load IP Whitelist data:", err);
      toast.error(err?.message || "Failed to load IP whitelist from server");
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [statusFilter, protocolFilter, customerFilter, searchTerm]);

  // Load access logs
  const fetchLogs = useCallback(async () => {
    try {
      const res = await ipWhitelistApi.getAccessLogs({
        decision: logDecisionFilter,
        protocol: logProtocolFilter,
        search: logSearchTerm,
        limit: 50,
      });
      if (res.success && res.data) {
        setLogs(res.data);
      }
    } catch (err: any) {
      console.error("Failed to load access logs:", err);
    }
  }, [logDecisionFilter, logProtocolFilter, logSearchTerm]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (activeTab === "logs") {
      fetchLogs();
    }
  }, [activeTab, fetchLogs]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchData();
    if (activeTab === "logs") {
      await fetchLogs();
    }
    toast.success("Security status refreshed");
  };

  const handleOpenAddModal = (defaultCustId?: string) => {
    const custId =
      defaultCustId ||
      formData.customerId ||
      (customers.length > 0 ? customers[0].id : "");
    setFormData({
      customerId: custId,
      ipAddress: "",
      targetProtocol: "BOTH",
      description: "",
      status: "ACTIVE",
      expiresAt: "",
    });
    setIsAddModalOpen(true);
  };

  // Add rule submit
  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerId) {
      toast.error("Please select a valid customer");
      return;
    }
    if (!formData.ipAddress.trim()) {
      toast.error("Please enter an IP address or CIDR subnet");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await ipWhitelistApi.create({
        customerId: formData.customerId,
        ipAddress: formData.ipAddress.trim(),
        targetProtocol: formData.targetProtocol,
        description: formData.description.trim() || undefined,
        status: formData.status,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null,
      });

      if (res.success) {
        toast.success(`Whitelisted IP ${formData.ipAddress} successfully`);
        setIsAddModalOpen(false);
        setFormData({
          customerId: customers[0]?.id || "",
          ipAddress: "",
          targetProtocol: "BOTH",
          description: "",
          status: "ACTIVE",
          expiresAt: "",
        });
        fetchData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to add IP to whitelist");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Edit rule submit
  const handleEditRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRule) return;

    try {
      setIsSubmitting(true);
      const res = await ipWhitelistApi.update(editingRule.id, {
        targetProtocol: editFormData.targetProtocol,
        description: editFormData.description.trim() || null,
        status: editFormData.status,
        expiresAt: editFormData.expiresAt ? new Date(editFormData.expiresAt).toISOString() : null,
      });

      if (res.success) {
        toast.success("IP Whitelist rule updated successfully");
        setEditingRule(null);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update IP rule");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Toggle rule status (ACTIVE <-> DISABLED)
  const handleToggleStatus = async (rule: CustomerIpWhitelistRecord) => {
    const nextStatus = rule.status === "ACTIVE" ? "DISABLED" : "ACTIVE";
    try {
      const res = await ipWhitelistApi.toggleStatus(rule.id, nextStatus);
      if (res.success) {
        toast.info(`IP rule ${rule.ipAddress} changed to ${nextStatus}`);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to change rule status");
    }
  };

  // Delete rule
  const handleDelete = async (id: string, ipAddress: string) => {
    if (!confirm(`Are you sure you want to remove ${ipAddress} from the customer whitelist?`)) {
      return;
    }
    try {
      const res = await ipWhitelistApi.remove(id);
      if (res.success) {
        toast.warning(`IP rule ${ipAddress} removed from whitelist`);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove IP rule");
    }
  };

  // Open policy modal for a customer
  const handleOpenPolicyModal = async (customerId: string) => {
    try {
      const res = await ipWhitelistApi.getCustomerOverview(customerId);
      if (res.success && res.data) {
        setSelectedCustomerPolicy(res.data);
        setPolicyForm({
          httpApiWhitelistEnabled: res.data.policy.httpApiWhitelistEnabled,
          smppWhitelistEnabled: res.data.policy.smppWhitelistEnabled,
          defaultAction: (res.data.policy.defaultAction as any) || "DENY",
        });
        setIsPolicyModalOpen(true);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to fetch customer security policy");
    }
  };

  // Save policy
  const handleSavePolicy = async () => {
    if (!selectedCustomerPolicy) return;

    try {
      setIsSavingPolicy(true);
      const res = await ipWhitelistApi.updateCustomerPolicy(
        selectedCustomerPolicy.customer.id,
        policyForm
      );
      if (res.success) {
        toast.success(`Security policy updated for ${selectedCustomerPolicy.customer.displayName}`);
        setIsPolicyModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update security policy");
    } finally {
      setIsSavingPolicy(false);
    }
  };

  const protocolDisplay = (proto: string) => {
    if (proto === "HTTP_API") return "HTTP API (443)";
    if (proto === "SMPP") return "SMPP (2775)";
    return "Both (HTTP & SMPP)";
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Customer IP Whitelisting & Ingress Firewall
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              SECURITY LAYER
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Strict IP & CIDR allowlisting for downstream customer SMPP binds (port 2775) and HTTP API endpoints
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            onClick={handleRefresh}
            variant="outline"
            size="sm"
            disabled={isRefreshing}
            className="font-mono text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Button
            onClick={() => handleOpenAddModal()}
            size="sm"
            className="font-mono text-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Allowed IP / CIDR</span>
          </Button>
        </div>
      </div>

      {/* Honest Ingress & Firewall Architecture Banner */}
      <div className="p-3.5 rounded-lg border border-indigo-200 bg-indigo-50/70 text-indigo-900 text-xs flex items-start gap-3 shadow-xs">
        <Server className="w-4 h-4 text-indigo-700 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-bold uppercase tracking-wider text-[11px] text-indigo-950 font-mono">
              INGRESS DEFENSE STATUS:
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-100 text-emerald-800 border border-emerald-300">
              LAYER 1 APP ENFORCEMENT ACTIVE
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-100 text-amber-800 border border-amber-300">
              LAYER 2 KERNEL SYNC STANDBY
            </span>
          </div>
          <p className="text-[11.5px] text-indigo-800/90 leading-relaxed font-sans">
            RevoxTelecom ingress ports (HTTP 443 & SMPP 2775) are multi-tenant carrier endpoints.
            Source IP & CIDR restrictions are actively enforced per-customer by Node.js middleware and SMPP bind verification.
            Global network port blocking is avoided to ensure downstream customer isolation.
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Active Whitelist Rules"
          value={summary?.totalActiveRules ?? 0}
          subtitle={`${summary?.totalDisabledRules ?? 0} disabled | ${summary?.totalExpiredRules ?? 0} expired`}
          icon={ShieldCheck}
          highlightColor="emerald"
        />
        <StatCard
          title="Protected Customers"
          value={summary?.protectedCustomersCount ?? 0}
          subtitle={`Out of ${customers.length} total accounts`}
          icon={Lock}
          highlightColor="blue"
        />
        <StatCard
          title="Blocked Ingress Requests"
          value={summary?.blockedAttempts24h ?? 0}
          subtitle={`${summary?.blockedAttemptsTotal ?? 0} blocked all-time`}
          icon={ShieldX}
          highlightColor="rose"
        />
        <StatCard
          title="Protocol Breakdown"
          value={summary ? summary.protocolCounts.HTTP_API + summary.protocolCounts.SMPP + summary.protocolCounts.BOTH : 0}
          subtitle={`${summary?.protocolCounts.HTTP_API ?? 0} HTTP | ${summary?.protocolCounts.SMPP ?? 0} SMPP | ${summary?.protocolCounts.BOTH ?? 0} Both`}
          icon={Layers}
          highlightColor="purple"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200">
        <button
          onClick={() => setActiveTab("rules")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
            activeTab === "rules"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Allowed IP Rules</span>
          <span className="ml-1 text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-full">
            {rules.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("policies")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
            activeTab === "policies"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Customer Policies</span>
          <span className="ml-1 text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-full">
            {customers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("logs")}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold border-b-2 transition-all ${
            activeTab === "logs"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Security Access Logs</span>
          <span className="ml-1 text-[10px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded-full">
            {logs.length}
          </span>
        </button>
      </div>

      {/* TAB 1: IP Whitelist Rules Table */}
      {activeTab === "rules" && (
        <Card className="overflow-hidden">
          {/* Controls Bar */}
          <div className="p-3 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-72 font-mono">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search IP, customer, description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 font-mono text-xs h-8 bg-white"
                />
              </div>

              {/* Status Filter */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32 h-8 text-xs font-mono bg-white">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Status</SelectItem>
                  <SelectItem value="ACTIVE">Active</SelectItem>
                  <SelectItem value="DISABLED">Disabled</SelectItem>
                  <SelectItem value="EXPIRED">Expired</SelectItem>
                </SelectContent>
              </Select>

              {/* Protocol Filter */}
              <Select value={protocolFilter} onValueChange={setProtocolFilter}>
                <SelectTrigger className="w-36 h-8 text-xs font-mono bg-white">
                  <SelectValue placeholder="Protocol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Protocols</SelectItem>
                  <SelectItem value="BOTH">Both (HTTP & SMPP)</SelectItem>
                  <SelectItem value="SMPP">SMPP (Port 2775)</SelectItem>
                  <SelectItem value="HTTP_API">HTTP API (443)</SelectItem>
                </SelectContent>
              </Select>

              {/* Customer Filter */}
              <Select value={customerFilter} onValueChange={setCustomerFilter}>
                <SelectTrigger className="w-40 h-8 text-xs font-mono bg-white">
                  <SelectValue placeholder="Customer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Customers</SelectItem>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.displayName} ({c.customerCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <span className="text-xs font-mono text-slate-500">
              Showing {rules.length} rule(s)
            </span>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600 mx-auto mb-2" />
                <p className="text-xs font-mono text-slate-500">Loading whitelist rules...</p>
              </div>
            ) : rules.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <ShieldAlert className="w-8 h-8 text-slate-300 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-700">No Whitelist Rules Found</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {searchTerm || statusFilter !== "ALL" || protocolFilter !== "ALL"
                    ? "No IP rules match the selected filter criteria."
                    : "No IP allowlist rules currently exist in the database. Add an allowed IP or subnet to secure customer ingress connections."}
                </p>
                <Button
                  onClick={() => handleOpenAddModal()}
                  size="sm"
                  className="font-mono text-xs mt-2"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add First Allowed IP</span>
                </Button>
              </div>
            ) : (
              <Table className="w-full text-xs text-left font-mono text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">IP Address / Subnet</TableHead>
                    <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                    <TableHead className="py-2.5 px-3">Target Protocol</TableHead>
                    <TableHead className="py-2.5 px-3">Node Description</TableHead>
                    <TableHead className="py-2.5 px-3">Status</TableHead>
                    <TableHead className="py-2.5 px-3">Created / Expires</TableHead>
                    <TableHead className="py-2.5 px-3 text-right font-sans">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {rules.map((rule) => (
                    <TableRow key={rule.id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="py-2.5 px-3 font-bold text-blue-600">
                        <div className="flex items-center gap-1.5">
                          <span>{rule.ipAddress}</span>
                          <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-600">
                            {rule.ipVersion}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans">
                        <div className="font-semibold text-slate-800">
                          {rule.customer?.displayName || "Unknown Customer"}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          {rule.customer?.customerCode || rule.customerId}
                        </div>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold text-[10px]">
                          {protocolDisplay(rule.targetProtocol)}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-600 max-w-xs truncate font-sans">
                        {rule.description || "—"}
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            rule.status === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : rule.status === "EXPIRED"
                              ? "bg-amber-100 text-amber-800 border border-amber-200"
                              : "bg-rose-100 text-rose-800 border border-rose-200"
                          }`}
                        >
                          {rule.status}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-500">
                        <div>Added: {formatDateTime(rule.createdAt)}</div>
                        {rule.expiresAt ? (
                          <div className="text-[10px] text-amber-700">
                            Exp: {formatDateTime(rule.expiresAt)}
                          </div>
                        ) : (
                          <div className="text-[10px] text-slate-400">Never expires</div>
                        )}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-right font-sans">
                        <div className="flex items-center justify-end gap-1">
                          {/* Toggle Status */}
                          <Button
                            onClick={() => handleToggleStatus(rule)}
                            variant="ghost"
                            size="xs"
                            className="text-[10px] font-mono h-7"
                          >
                            {rule.status === "ACTIVE" ? "Disable" : "Enable"}
                          </Button>

                          {/* Edit Rule */}
                          <Button
                            onClick={() => {
                              setEditingRule(rule);
                              setEditFormData({
                                targetProtocol: rule.targetProtocol,
                                description: rule.description || "",
                                status: rule.status,
                                expiresAt: rule.expiresAt ? rule.expiresAt.slice(0, 16) : "",
                              });
                            }}
                            variant="ghost"
                            size="icon-xs"
                            title="Edit Rule"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>

                          {/* Delete */}
                          <Button
                            onClick={() => handleDelete(rule.id, rule.ipAddress)}
                            variant="ghost-destructive"
                            size="icon-xs"
                            title="Delete Rule"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      )}

      {/* TAB 2: Customer Security Policies */}
      {activeTab === "policies" && (
        <Card className="overflow-hidden">
          <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h2 className="text-xs font-bold font-mono uppercase text-slate-700">
                Customer Ingress Enforcement Policies
              </h2>
              <p className="text-[11px] text-slate-500">
                Configure whether HTTP API and SMPP IP allowlists are actively enforced for each customer.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {customers.length} Customers Configured
            </span>
          </div>

          <div className="overflow-x-auto">
            <Table className="w-full text-xs font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                  <TableHead className="py-2.5 px-3">Account Code</TableHead>
                  <TableHead className="py-2.5 px-3">Account Status</TableHead>
                  <TableHead className="py-2.5 px-3">Enforcement Policies</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {customers.map((cust) => (
                  <TableRow key={cust.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="py-3 px-3 font-sans">
                      <div className="font-bold text-slate-800">{cust.displayName}</div>
                      {cust.companyName && (
                        <div className="text-[10px] text-slate-400">{cust.companyName}</div>
                      )}
                    </TableCell>

                    <TableCell className="py-3 px-3 text-blue-600 font-bold">
                      {cust.customerCode}
                    </TableCell>

                    <TableCell className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          cust.accountStatus === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {cust.accountStatus}
                      </span>
                    </TableCell>

                    <TableCell className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 font-sans">
                          Manage HTTP & SMPP Whitelisting:
                        </span>
                        <Button
                          onClick={() => handleOpenPolicyModal(cust.id)}
                          variant="outline"
                          size="xs"
                          className="font-mono text-[10px] h-6"
                        >
                          <Sliders className="w-3 h-3 mr-1" />
                          View / Edit Policy
                        </Button>
                      </div>
                    </TableCell>

                    <TableCell className="py-3 px-3 text-right font-sans">
                      <Button
                        onClick={() => handleOpenAddModal(cust.id)}
                        variant="ghost"
                        size="xs"
                        className="text-[10px] font-mono h-6 text-blue-600"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Add IP
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}

      {/* TAB 3: Security Access Logs */}
      {activeTab === "logs" && (
        <Card className="overflow-hidden">
          <div className="p-3 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-64 font-mono">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Filter by source IP or reason..."
                  value={logSearchTerm}
                  onChange={(e) => setLogSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 font-mono text-xs h-8 bg-white"
                />
              </div>

              <Select value={logDecisionFilter} onValueChange={setLogDecisionFilter}>
                <SelectTrigger className="w-32 h-8 text-xs font-mono bg-white">
                  <SelectValue placeholder="Decision" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Decisions</SelectItem>
                  <SelectItem value="ALLOWED">Allowed</SelectItem>
                  <SelectItem value="BLOCKED">Blocked</SelectItem>
                </SelectContent>
              </Select>

              <Select value={logProtocolFilter} onValueChange={setLogProtocolFilter}>
                <SelectTrigger className="w-32 h-8 text-xs font-mono bg-white">
                  <SelectValue placeholder="Protocol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Protocols</SelectItem>
                  <SelectItem value="HTTP_API">HTTP API</SelectItem>
                  <SelectItem value="SMPP">SMPP</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={fetchLogs}
              variant="outline"
              size="xs"
              className="font-mono text-[10px] h-8"
            >
              <RefreshCw className="w-3 h-3 mr-1" />
              Refresh Logs
            </Button>
          </div>

          <div className="overflow-x-auto">
            {logs.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-700">No Access Logs Recorded</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Access decisions for customer HTTP API requests and SMPP binds will be displayed here in real time.
                </p>
              </div>
            ) : (
              <Table className="w-full text-xs font-mono text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                    <TableHead className="py-2.5 px-3">Source IP</TableHead>
                    <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                    <TableHead className="py-2.5 px-3">Protocol</TableHead>
                    <TableHead className="py-2.5 px-3">Decision</TableHead>
                    <TableHead className="py-2.5 px-3">Reason / Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <TableRow key={log.id} className="hover:bg-slate-50">
                      <TableCell className="py-2.5 px-3 text-slate-500">
                        {formatDateTime(log.createdAt)}
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                        {log.sourceIp}
                      </TableCell>
                      <TableCell className="py-2.5 px-3 font-sans">
                        {log.customer?.displayName ? (
                          <span>
                            <span className="font-semibold text-slate-800">{log.customer.displayName}</span>
                            <span className="text-slate-400 ml-1 font-mono text-[10px]">
                              ({log.customer.customerCode})
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-400">Unidentified</span>
                        )}
                      </TableCell>
                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                          {log.targetProtocol}
                        </span>
                      </TableCell>
                      <TableCell className="py-2.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            log.accessDecision === "ALLOWED"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                              : "bg-rose-100 text-rose-800 border border-rose-200"
                          }`}
                        >
                          {log.accessDecision}
                        </span>
                      </TableCell>
                      <TableCell className="py-2.5 px-3 text-slate-600 font-sans max-w-sm truncate">
                        {log.reason}
                        {log.requestPath && (
                          <span className="text-slate-400 ml-1 font-mono">[{log.requestPath}]</span>
                        )}
                        {log.requestedSystemId && (
                          <span className="text-slate-400 ml-1 font-mono">
                            [SystemID: {log.requestedSystemId}]
                          </span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      )}

      {/* Add IP Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Whitelist Ingress IP Address"
        subtitle="Permits TCP packets through security filter for SMPP binds or HTTP API calls"
        maxWidth="md"
      >
        <form onSubmit={handleAddRule} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Customer *</label>
            {customers.length === 0 ? (
              <div className="p-2.5 border border-dashed border-amber-300 bg-amber-50 rounded text-amber-800 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>No active customers found. Please register a customer in Customer Management first.</span>
              </div>
            ) : (
              <Select
                value={formData.customerId || (customers.length > 0 ? customers[0].id : undefined)}
                onValueChange={(v) => setFormData({ ...formData, customerId: v })}
              >
                <SelectTrigger className="w-full font-mono text-xs">
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.displayName} ({c.customerCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <p className="text-[10px] text-slate-400 mt-1">
              Select existing registered customer from database
            </p>
          </div>

          <div className="font-mono">
            <label className="block text-slate-700 font-semibold mb-1">
              IP Address or CIDR Subnet *
            </label>
            <Input
              type="text"
              placeholder="e.g. 103.45.67.89 or 103.45.67.0/24 or 2001:db8::/32"
              value={formData.ipAddress}
              onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
              className="w-full text-xs font-mono"
              required
            />
            <p className="text-[10px] text-slate-400 font-sans mt-1">
              Supports IPv4, IPv6, and CIDR subnets (e.g., /24, /32, /48)
            </p>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Target Protocol *</label>
            <Select
              value={formData.targetProtocol}
              onValueChange={(v: any) => setFormData({ ...formData, targetProtocol: v })}
            >
              <SelectTrigger className="w-full font-mono text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BOTH">Both (SMPP Port 2775 & HTTP API 443)</SelectItem>
                <SelectItem value="SMPP">SMPP Port 2775 Only</SelectItem>
                <SelectItem value="HTTP_API">HTTP API Port 443 Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">
              Node Description / Location
            </label>
            <Input
              type="text"
              placeholder="e.g. Primary EJOIN EIMS gateway cluster node 1 (Kathmandu DC)"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Initial Status</label>
              <Select
                value={formData.status}
                onValueChange={(v: any) => setFormData({ ...formData, status: v })}
              >
                <SelectTrigger className="w-full font-mono text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ACTIVE">Active (Enforced)</SelectItem>
                  <SelectItem value="DISABLED">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">
                Expiry Date (Optional)
              </label>
              <Input
                type="datetime-local"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                className="w-full text-xs font-mono"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              variant="ghost"
              size="sm"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  Saving...
                </>
              ) : (
                "Add to Whitelist"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit IP Modal */}
      {editingRule && (
        <Modal
          isOpen={!!editingRule}
          onClose={() => setEditingRule(null)}
          title={`Edit Whitelist Rule: ${editingRule.ipAddress}`}
          subtitle={`Customer: ${editingRule.customer?.displayName} (${editingRule.customer?.customerCode})`}
          maxWidth="md"
        >
          <form onSubmit={handleEditRule} className="space-y-4 text-xs font-sans">
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Target Protocol</label>
              <Select
                value={editFormData.targetProtocol}
                onValueChange={(v: any) =>
                  setEditFormData({ ...editFormData, targetProtocol: v })
                }
              >
                <SelectTrigger className="w-full font-mono text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BOTH">Both (SMPP Port 2775 & HTTP API 443)</SelectItem>
                  <SelectItem value="SMPP">SMPP Port 2775 Only</SelectItem>
                  <SelectItem value="HTTP_API">HTTP API Port 443 Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-slate-700 font-semibold mb-1">Node Description</label>
              <Input
                type="text"
                value={editFormData.description}
                onChange={(e) =>
                  setEditFormData({ ...editFormData, description: e.target.value })
                }
                className="w-full text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Rule Status</label>
                <Select
                  value={editFormData.status}
                  onValueChange={(v: any) =>
                    setEditFormData({ ...editFormData, status: v })
                  }
                >
                  <SelectTrigger className="w-full font-mono text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="DISABLED">Disabled</SelectItem>
                    <SelectItem value="EXPIRED">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Expiry Date (Optional)
                </label>
                <Input
                  type="datetime-local"
                  value={editFormData.expiresAt}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, expiresAt: e.target.value })
                  }
                  className="w-full text-xs font-mono"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <Button
                type="button"
                onClick={() => setEditingRule(null)}
                variant="ghost"
                size="sm"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Updating...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Customer Security Policy Modal */}
      {selectedCustomerPolicy && (
        <Modal
          isOpen={isPolicyModalOpen}
          onClose={() => setIsPolicyModalOpen(false)}
          title={`Ingress Security Policy: ${selectedCustomerPolicy.customer.displayName}`}
          subtitle={`Account Code: ${selectedCustomerPolicy.customer.customerCode}`}
          maxWidth="md"
        >
          <div className="space-y-4 text-xs font-sans">
            {/* Live Stats */}
            <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 rounded border border-slate-200 text-center font-mono">
              <div>
                <div className="text-[10px] text-slate-400">ACTIVE RULES</div>
                <div className="text-sm font-bold text-emerald-600">
                  {selectedCustomerPolicy.stats.activeRulesCount}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">EXPIRED</div>
                <div className="text-sm font-bold text-amber-600">
                  {selectedCustomerPolicy.stats.expiredRulesCount}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">BLOCKED ATTEMPTS</div>
                <div className="text-sm font-bold text-rose-600">
                  {selectedCustomerPolicy.stats.totalBlockedAttempts}
                </div>
              </div>
            </div>

            {/* HTTP API Toggle */}
            <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-white">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-blue-600" />
                  <span>Enforce HTTP API IP Whitelisting</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  When enabled, only requests from whitelisted IPs can access SMS endpoints via port 443.
                </p>
              </div>
              <input
                type="checkbox"
                checked={policyForm.httpApiWhitelistEnabled}
                onChange={(e) =>
                  setPolicyForm({ ...policyForm, httpApiWhitelistEnabled: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
            </div>

            {/* SMPP Toggle */}
            <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg bg-white">
              <div className="space-y-0.5">
                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Enforce SMPP IP Whitelisting</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  When enabled, only TCP connections from whitelisted IPs can bind on port 2775.
                </p>
              </div>
              <input
                type="checkbox"
                checked={policyForm.smppWhitelistEnabled}
                onChange={(e) =>
                  setPolicyForm({ ...policyForm, smppWhitelistEnabled: e.target.checked })
                }
                className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
              />
            </div>

            {/* Warning Alert */}
            {(policyForm.httpApiWhitelistEnabled || policyForm.smppWhitelistEnabled) && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2 text-amber-800 text-[11px]">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Strict Enforcement Warning:</span> Enabling IP whitelisting
                  will reject all incoming customer connections from unauthorized IP addresses with HTTP 403 or SMPP bind failure.
                </div>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <Button
                type="button"
                onClick={() => setIsPolicyModalOpen(false)}
                variant="ghost"
                size="sm"
                disabled={isSavingPolicy}
              >
                Cancel
              </Button>
              <Button onClick={handleSavePolicy} size="sm" disabled={isSavingPolicy}>
                {isSavingPolicy ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Updating...
                  </>
                ) : (
                  "Save Policy"
                )}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default function IpWhitelistPage() {
  return (
    <Suspense fallback={null}>
      <IpWhitelistContent />
    </Suspense>
  );
}
