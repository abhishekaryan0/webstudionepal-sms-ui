"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  KeyRound,
  Search,
  Plus,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  Terminal,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  RotateCw,
  Zap,
  Globe,
  Loader2,
  Lock,
  ArrowUpRight,
  Shield,
} from "lucide-react";
import {
  customersApi,
  type GlobalHttpCredentialRecord,
  type CustomerRecord,
  type CreateApiCredentialResult,
  ApiClientError,
  API_BASE_URL,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Modal } from "@/components/ui/modal";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function HttpAccountsPage() {
  const [credentials, setCredentials] = useState<GlobalHttpCredentialRecord[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Provisioning Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [provisionCustomerId, setProvisionCustomerId] = useState<string>("");
  const [provisionKeyName, setProvisionKeyName] = useState("");
  const [provisionExpiresInDays, setProvisionExpiresInDays] = useState<number | undefined>(undefined);

  // Key Rotation & Reveal Modal State
  const [revealedKey, setRevealedKey] = useState<{
    customerName: string;
    apiKeyId: string;
    apiSecret: string;
  } | null>(null);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);

  // Quick cURL Spec Modal
  const [selectedCred, setSelectedCred] = useState<GlobalHttpCredentialRecord | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [credsRes, custsRes] = await Promise.all([
        customersApi.listAllCredentials(),
        customersApi.list({ limit: 100 }),
      ]);

      if (credsRes.data) {
        setCredentials(credsRes.data.items || []);
      }
      if (custsRes.data) {
        setCustomers(custsRes.data.items || []);
        if (custsRes.data.items?.length > 0 && !provisionCustomerId) {
          setProvisionCustomerId(custsRes.data.items[0].id);
        }
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load HTTP API accounts";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [provisionCustomerId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchData();
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedKeyId(null), 2000);
  };

  // Create / Provision New API Key
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!provisionCustomerId) {
      toast.error("Please select a customer");
      return;
    }
    const customer = customers.find((c) => c.id === provisionCustomerId);

    try {
      setIsSubmitting(true);
      const res = await customersApi.createApiCredential(provisionCustomerId, {
        name: provisionKeyName || "Wholesale REST Ingress Key",
        expiresInDays: provisionExpiresInDays,
      });

      if (res.data?.apiSecret) {
        setRevealedKey({
          customerName: customer?.displayName || "Customer",
          apiKeyId: res.data.credential?.apiKeyId || res.data.apiKeyId || "",
          apiSecret: res.data.apiSecret,
        });
        toast.success("API Credentials created successfully!");
      }

      setIsCreateModalOpen(false);
      setProvisionKeyName("");
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to create API key");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Rotate Key
  const handleRotate = async (cred: GlobalHttpCredentialRecord) => {
    if (
      !confirm(
        `Are you sure you want to rotate key "${cred.name}" for customer "${cred.customer.displayName}"?\n\nThe existing key will be immediately invalidated and a new secret generated.`
      )
    ) {
      return;
    }

    try {
      const res = await customersApi.rotateApiCredential(cred.customerId, cred.id);
      if (res.data?.apiSecret) {
        setRevealedKey({
          customerName: cred.customer.displayName,
          apiKeyId: res.data.credential?.apiKeyId || res.data.apiKeyId || "",
          apiSecret: res.data.apiSecret,
        });
        toast.success(`Rotated API Key for ${cred.customer.displayName}!`);
      }
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to rotate API key");
    }
  };

  // Revoke Key
  const handleRevoke = async (cred: GlobalHttpCredentialRecord) => {
    if (
      !confirm(
        `Are you sure you want to revoke key "${cred.name}" for customer "${cred.customer.displayName}"?\n\nRequests using this key will immediately fail with HTTP 401 Unauthorized.`
      )
    ) {
      return;
    }

    try {
      await customersApi.revokeApiCredential(cred.customerId, cred.id);
      toast.success(`Revoked key ${cred.apiKeyId}`);
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to revoke API key");
    }
  };

  // Filter
  const filteredCredentials = credentials.filter((c) => {
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    if (!searchTerm.trim()) return matchesStatus;
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      c.name.toLowerCase().includes(term) ||
      c.apiKeyId.toLowerCase().includes(term) ||
      c.customer.displayName.toLowerCase().includes(term) ||
      c.customer.customerCode.toLowerCase().includes(term) ||
      (c.customer.companyName && c.customer.companyName.toLowerCase().includes(term)) ||
      c.customer.allowedIps.some((ip) => ip.ipAddress.includes(term));
    return matchesStatus && matchesSearch;
  });

  // KPI Calculations
  const activeCount = credentials.filter((c) => c.status === "ACTIVE").length;
  const revokedCount = credentials.filter((c) => c.status === "REVOKED").length;
  const totalTpsCeiling = credentials
    .filter((c) => c.status === "ACTIVE")
    .reduce((sum, c) => sum + (c.customer.maximumTPS || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              HTTP API Account & Credential Management
            </h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded uppercase">
              REST INGRESS V1
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {credentials.length} Provisioned {credentials.length === 1 ? "Key" : "Keys"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage customer REST API keys, SHA-256 bearer credentials, TPS rate limits, IP whitelists, and DLR webhooks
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
            <Link href="/docs">
              <ExternalLink className="w-3.5 h-3.5 mr-1 text-blue-600" />
              API Docs
            </Link>
          </Button>

          <Button
            onClick={() => setIsCreateModalOpen(true)}
            size="sm"
            variant="dark"
            className="h-8 text-xs font-mono"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            Generate API Key
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Active API Accounts"
          value={activeCount}
          subtitle="Ready for HTTP dispatch"
          icon={KeyRound}
          highlightColor="cyan"
        />
        <StatCard
          title="Ingress TPS Ceiling"
          value={`${formatNumber(totalTpsCeiling)} TPS`}
          subtitle="Sum of active accounts"
          icon={Zap}
          highlightColor="amber"
        />
        <StatCard
          title="Total Keys Generated"
          value={credentials.length}
          subtitle={`${revokedCount} Revoked / Rotated`}
          icon={ShieldCheck}
          highlightColor="emerald"
        />
        <StatCard
          title="Security Enforcement"
          value="SHA-256 Hash"
          subtitle="Zero plaintext in PostgreSQL"
          icon={Lock}
          highlightColor="purple"
        />
      </div>

      {/* Ingress Endpoint Documentation Banner */}
      <Card className="p-4 bg-slate-900 text-slate-200 font-mono text-xs space-y-2 border border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 status-pulse-green"></span>
            <span className="font-bold text-white text-sm font-sans">
              Wholesale HTTP Dispatch Endpoint (REST API Ingress)
            </span>
          </div>
          <span className="text-cyan-400 text-[11px]">
            Authentication: <code className="text-white">Authorization: Bearer &lt;API_SECRET&gt;</code>
          </span>
        </div>
        <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex items-center justify-between">
          <code className="text-emerald-400 text-xs">
            POST {API_BASE_URL}/sms/send
          </code>
          <Button
            onClick={() => handleCopy(`${API_BASE_URL}/sms/send`, "api-endpoint")}
            variant="ghost"
            size="icon-xs"
            className="text-slate-400 hover:bg-slate-800 hover:text-white"
            title="Copy Endpoint"
          >
            {copiedKeyId === "api-endpoint" ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>
      </Card>

      {/* Credentials Table Card */}
      <Card className="overflow-hidden">
        {/* Controls Bar */}
        <div className="p-3 border-b border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full sm:w-80 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by key ID, customer, or IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono text-xs bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded p-1 text-[11px] font-mono">
              <span className="text-slate-400 px-1.5 font-sans">Status:</span>
              {(["ALL", "ACTIVE", "REVOKED"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-2 py-0.5 rounded font-bold transition-colors ${
                    statusFilter === s
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 font-sans">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            Loading HTTP API accounts, please wait...
          </div>
        ) : filteredCredentials.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-sans space-y-3">
            <KeyRound className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
            <div className="text-sm font-semibold text-slate-700">No HTTP API accounts found</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchTerm || statusFilter !== "ALL"
                ? "No credentials match the active search or status filter."
                : "No customer HTTP API keys have been generated yet."}
            </p>
            <Button onClick={() => setIsCreateModalOpen(true)} variant="dark" size="sm">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Generate First API Key
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Key Name</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Customer Platform</TableHead>
                  <TableHead className="py-2.5 px-3">Public API Key ID</TableHead>
                  <TableHead className="py-2.5 px-3">Secret Hash</TableHead>
                  <TableHead className="py-2.5 px-3">TPS Ceiling</TableHead>
                  <TableHead className="py-2.5 px-3">IP Whitelist</TableHead>
                  <TableHead className="py-2.5 px-3">DLR Webhook</TableHead>
                  <TableHead className="py-2.5 px-3">SMS Volume</TableHead>
                  <TableHead className="py-2.5 px-3">Status</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredCredentials.map((cred) => {
                  const hasWhitelist = cred.customer.allowedIps && cred.customer.allowedIps.length > 0;
                  const hasWebhook = Boolean(cred.customer.webhookUrl);

                  return (
                    <TableRow key={cred.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Key Name */}
                      <TableCell className="py-3 px-3">
                        <span className="font-bold text-slate-900 block">{cred.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Created {new Date(cred.createdAt).toLocaleDateString()}
                        </span>
                      </TableCell>

                      {/* Customer */}
                      <TableCell className="py-3 px-3 font-sans">
                        <Link
                          href={`/customers/${cred.customerId}`}
                          className="font-bold text-blue-600 hover:underline flex items-center gap-1"
                        >
                          {cred.customer.displayName}
                          <ArrowUpRight className="w-3 h-3 text-slate-400" />
                        </Link>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {cred.customer.customerCode}
                        </span>
                      </TableCell>

                      {/* Public API Key ID */}
                      <TableCell className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-slate-800 font-mono">
                            {cred.apiKeyId.slice(0, 16)}...
                          </span>
                          <button
                            onClick={() => handleCopy(cred.apiKeyId, cred.id)}
                            className="text-slate-400 hover:text-slate-800 p-0.5 rounded hover:bg-slate-100"
                            title="Copy Key ID"
                          >
                            {copiedKeyId === cred.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </TableCell>

                      {/* Secret Hash */}
                      <TableCell className="py-3 px-3 text-slate-600">
                        <span className="bg-slate-50 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200 text-[10px]">
                          {cred.secretPrefix}••••••••
                        </span>
                      </TableCell>

                      {/* TPS Limit */}
                      <TableCell className="py-3 px-3 font-bold text-slate-900">
                        <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                          {cred.customer.maximumTPS || 50} TPS
                        </span>
                      </TableCell>

                      {/* IP Whitelist */}
                      <TableCell className="py-3 px-3">
                        {hasWhitelist ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 text-[10px]">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            {cred.customer.allowedIps.length} IPs
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">
                            <Globe className="w-3 h-3 text-slate-400" />
                            Open Ingress
                          </span>
                        )}
                      </TableCell>

                      {/* DLR Webhook */}
                      <TableCell className="py-3 px-3">
                        {hasWebhook ? (
                          <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Active
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </TableCell>

                      {/* SMS Volume */}
                      <TableCell className="py-3 px-3 text-slate-700 font-bold">
                        {formatNumber(cred.customer.messageCount)} SMS
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3 px-3">
                        <StatusBadge status={cred.status} />
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="py-3 px-3 text-right font-sans">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setSelectedCred(cred)}
                            className="h-7 px-2 text-[10px] font-mono"
                            title="View cURL integration snippet"
                          >
                            <Terminal className="w-3 h-3 mr-1" />
                            Snippet
                          </Button>

                          {cred.status === "ACTIVE" && (
                            <>
                              <Button
                                onClick={() => handleRotate(cred)}
                                variant="secondary"
                                size="xs"
                                className="h-7 px-2 text-[10px]"
                                title="Rotate Secret Key"
                              >
                                Rotate
                              </Button>
                              <Button
                                onClick={() => handleRevoke(cred)}
                                variant="ghost-destructive"
                                size="xs"
                                className="h-7 px-2 text-[10px]"
                                title="Revoke Key"
                              >
                                Revoke
                              </Button>
                            </>
                          )}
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

      {/* Provision API Account Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Provision Customer HTTP API Credentials"
        subtitle="Generates cryptographically secure API Key ID and hashed bearer secret"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-slate-700 font-semibold mb-1">Target Customer Account *</label>
            <Select
              value={provisionCustomerId}
              onValueChange={(v) => setProvisionCustomerId(v)}
            >
              <SelectTrigger className="w-full font-mono text-xs">
                <SelectValue placeholder="Select customer..." />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.displayName} ({c.customerCode})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-[10px] text-slate-400 mt-1 block">
              The generated key will be bound to this customer's wallet and rate limits.
            </span>
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Credential Name / Description *</label>
            <Input
              type="text"
              placeholder="e.g. EJOIN EIMS Gateway Production Key"
              value={provisionKeyName}
              onChange={(e) => setProvisionKeyName(e.target.value)}
              className="w-full text-xs font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-slate-700 font-semibold mb-1">Expiration Period</label>
            <Select
              value={provisionExpiresInDays ? String(provisionExpiresInDays) : "never"}
              onValueChange={(v) => setProvisionExpiresInDays(v === "never" ? undefined : Number(v))}
            >
              <SelectTrigger className="w-full font-mono text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="never">Never Expire (Standard Wholesale)</SelectItem>
                <SelectItem value="30">30 Days</SelectItem>
                <SelectItem value="90">90 Days</SelectItem>
                <SelectItem value="365">365 Days (1 Year)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded p-3 text-[11px] text-amber-800 space-y-1">
            <div className="font-bold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              One-Time Secret Notice
            </div>
            <p>
              The plaintext API secret will be displayed strictly <strong>once</strong> upon generation. You must copy and deliver it securely to the customer.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              variant="outline"
              size="sm"
            >
              Cancel
            </Button>
            <Button type="submit" variant="dark" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate Credentials"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* One-Time Secret Reveal Modal */}
      {revealedKey && (
        <Modal
          isOpen={Boolean(revealedKey)}
          onClose={() => setRevealedKey(null)}
          title="HTTP API Secret Key Generated"
          subtitle={`Deliver these credentials to customer: ${revealedKey.customerName}`}
          maxWidth="lg"
        >
          <div className="space-y-4 text-xs font-mono">
            <div className="bg-emerald-50 border border-emerald-300 rounded p-3 text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-emerald-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Key Provisioned Successfully
              </div>
              <p className="text-[11px] text-emerald-700">
                Copy and save this secret now. It is hashed before being saved in PostgreSQL and cannot be retrieved again.
              </p>
            </div>

            <div>
              <label className="text-slate-500 text-[10px] font-sans block mb-1">PUBLIC API KEY ID</label>
              <div className="flex items-center gap-1.5 bg-slate-100 p-2 rounded border border-slate-200">
                <code className="text-slate-800 font-bold flex-1 select-all">{revealedKey.apiKeyId}</code>
                <Button
                  onClick={() => handleCopy(revealedKey.apiKeyId, "reveal-id")}
                  variant="outline"
                  size="xs"
                  className="h-6 text-[10px]"
                >
                  {copiedKeyId === "reveal-id" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  Copy ID
                </Button>
              </div>
            </div>

            <div>
              <label className="text-slate-500 text-[10px] font-sans block mb-1 font-bold text-rose-600">
                API SECRET (ONE-TIME REVEAL)
              </label>
              <div className="flex items-center gap-1.5 bg-rose-50/50 p-2 rounded border border-rose-200">
                <code className="text-rose-700 font-bold flex-1 select-all break-all">{revealedKey.apiSecret}</code>
                <Button
                  onClick={() => handleCopy(revealedKey.apiSecret, "reveal-sec")}
                  variant="dark"
                  size="xs"
                  className="h-6 text-[10px] bg-rose-600 hover:bg-rose-700"
                >
                  {copiedKeyId === "reveal-sec" ? <Check className="w-3 h-3 text-white" /> : <Copy className="w-3 h-3" />}
                  Copy Secret
                </Button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex justify-end font-sans">
              <Button onClick={() => setRevealedKey(null)} variant="dark" size="sm">
                I Have Copied the Secret
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Snippet Modal */}
      {selectedCred && (
        <Modal
          isOpen={Boolean(selectedCred)}
          onClose={() => setSelectedCred(null)}
          title={`Integration Snippet: ${selectedCred.name}`}
          subtitle={`Customer: ${selectedCred.customer.displayName} (${selectedCred.customer.customerCode})`}
          maxWidth="lg"
        >
          <div className="space-y-3 text-xs font-mono">
            <p className="text-[11px] text-slate-600 font-sans">
              Downstream applications submit JSON payloads to WebstudioSMS ingress using the Bearer authorization header:
            </p>

            <div className="bg-slate-900 text-slate-100 p-3 rounded font-mono text-[11px] relative">
              <pre className="overflow-x-auto whitespace-pre-wrap">
{`curl -X POST ${API_BASE_URL}/sms/send \\
  -H "Authorization: Bearer <CUSTOMER_API_SECRET>" \\
  -H "Content-Type: application/json" \\
  -d '{
    "to": "8801712345678",
    "sender": "WEBSTUDIOSMS",
    "message": "Hello from WebstudioSMS SMS Gateway!"
  }'`}
              </pre>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-200 font-sans">
              <Button onClick={() => setSelectedCred(null)} variant="outline" size="sm">
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
