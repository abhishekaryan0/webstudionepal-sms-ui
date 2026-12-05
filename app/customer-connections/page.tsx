"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ArrowRightLeft,
  Radio,
  KeyRound,
  ShieldCheck,
  Search,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  Globe,
  Terminal,
  Code2,
  Server,
  Zap,
  Plus,
  ArrowUpRight,
  Lock,
  Shield,
  Layers,
  Send,
  Loader2,
} from "lucide-react";
import { customersApi, type CustomerRecord, ApiClientError, API_BASE_URL } from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";

export default function CustomerConnectionsPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [protocolFilter, setProtocolFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // Selected customer for Quick Connection Specs modal
  const [selectedCust, setSelectedCust] = useState<CustomerRecord | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const fetchConnections = useCallback(async () => {
    try {
      setLoading(true);
      const res = await customersApi.list({
        limit: 100,
        connectionType: protocolFilter,
        status: statusFilter,
      });

      if (res.data) {
        setCustomers(res.data.items || []);
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load customer connections";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [protocolFilter, statusFilter]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchConnections();
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Filter customers locally by search term
  const filteredCustomers = customers.filter((cust) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const hasKey = cust.apiCredentials?.some((k) => k.apiKeyId.toLowerCase().includes(term));
    return (
      cust.displayName.toLowerCase().includes(term) ||
      cust.customerCode.toLowerCase().includes(term) ||
      (cust.companyName && cust.companyName.toLowerCase().includes(term)) ||
      hasKey
    );
  });

  // Calculate live dynamic KPI metrics
  const totalGateways = customers.length;
  const activeHttpCount = customers.filter(
    (c) =>
      (c.connectionType === "HTTP" || c.connectionType === "BOTH") &&
      c.apiCredentials &&
      c.apiCredentials.length > 0 &&
      c.accountStatus === "ACTIVE"
  ).length;

  const smppAccountsCount = customers.filter(
    (c) => c.connectionType === "SMPP" || c.connectionType === "BOTH"
  ).length;

  const totalTpsCapacity = customers
    .filter((c) => c.accountStatus === "ACTIVE")
    .reduce((sum, c) => sum + (c.maximumTPS || 0), 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Customer Connectivity Matrix
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              DOWNSTREAM INGRESS
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {filteredCustomers.length} {filteredCustomers.length === 1 ? "Gateway" : "Gateways"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Holistic view of downstream client connection topologies, authentication keys, protocols, and ingress TPS limits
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
              <Code2 className="w-3.5 h-3.5 mr-1 text-blue-600" />
              API Docs
              <ExternalLink className="w-3 h-3 ml-1 text-slate-400" />
            </Link>
          </Button>

          <Button asChild variant="dark" size="sm" className="h-8 text-xs font-mono">
            <Link href="/customers">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Customer
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Active HTTP API Links"
          value={activeHttpCount}
          subtitle="REST API v1 Authorization"
          icon={KeyRound}
          highlightColor="cyan"
        />
        <StatCard
          title="SMPP Ingress Gateways"
          value={smppAccountsCount}
          subtitle="Port 2775 Transceiver/Transmitter"
          icon={Radio}
          highlightColor="blue"
        />
        <StatCard
          title="Ingress TPS Capacity"
          value={`${formatNumber(totalTpsCapacity)} TPS`}
          subtitle="Combined Active Max TPS"
          icon={Zap}
          highlightColor="amber"
        />
        <StatCard
          title="Total Downstream Gateways"
          value={totalGateways}
          subtitle="Database registered accounts"
          icon={ShieldCheck}
          highlightColor="emerald"
        />
      </div>

      {/* Connectivity Table */}
      <Card className="overflow-hidden">
        {/* Controls Bar */}
        <div className="p-3 border-b border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-50/50">
          <div className="relative w-full md:w-80 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by customer, code, or key ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono text-xs bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Protocol Filter */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded p-1 text-[11px] font-mono">
              <span className="text-slate-400 px-1.5 font-sans">Protocol:</span>
              {(["ALL", "HTTP", "SMPP", "BOTH"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setProtocolFilter(p)}
                  className={`px-2 py-0.5 rounded font-bold transition-colors ${
                    protocolFilter === p
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded p-1 text-[11px] font-mono">
              <span className="text-slate-400 px-1.5 font-sans">Status:</span>
              {(["ALL", "ACTIVE", "INACTIVE"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-2 py-0.5 rounded font-bold transition-colors ${
                    statusFilter === s
                      ? "bg-blue-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Table Content */}
        {loading ? (
          <div className="p-12 text-center text-slate-500 font-sans">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
            Loading customer connectivity matrix, please wait...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-sans space-y-3">
            <Server className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
            <div className="text-sm font-semibold text-slate-700">No customer connections found</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchTerm || protocolFilter !== "ALL" || statusFilter !== "ALL"
                ? "No customer connection records match the active filter criteria."
                : "No downstream customer gateways are currently provisioned in the database."}
            </p>
            <Button asChild variant="dark" size="sm">
              <Link href="/customers">
                <Plus className="w-3.5 h-3.5 mr-1" />
                Provision New Customer
              </Link>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3 font-sans">Customer Gateway</TableHead>
                  <TableHead className="py-2.5 px-3">Supported Protocol</TableHead>
                  <TableHead className="py-2.5 px-3">Active API Key ID</TableHead>
                  <TableHead className="py-2.5 px-3">IP Whitelist</TableHead>
                  <TableHead className="py-2.5 px-3">Max Ingress TPS</TableHead>
                  <TableHead className="py-2.5 px-3">Daily Traffic Limit</TableHead>
                  <TableHead className="py-2.5 px-3">Webhook DLR</TableHead>
                  <TableHead className="py-2.5 px-3">Status</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filteredCustomers.map((cust) => {
                  const activeKeys = (cust.apiCredentials || []).filter(
                    (k) => k.status === "ACTIVE"
                  );
                  const primaryKey = activeKeys[0];
                  const hasWhitelist = cust.allowedIps && cust.allowedIps.length > 0;
                  const hasWebhook = Boolean(cust.apiConfiguration?.webhookUrl);

                  return (
                    <TableRow key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Customer Gateway */}
                      <TableCell className="py-3 px-3 font-sans">
                        <Link
                          href={`/customers/${cust.id}`}
                          className="font-bold text-blue-600 hover:underline flex items-center gap-1"
                        >
                          {cust.displayName}
                          <ArrowUpRight className="w-3 h-3 text-slate-400" />
                        </Link>
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {cust.customerCode}
                          {cust.companyName && cust.companyName !== cust.displayName
                            ? ` • ${cust.companyName}`
                            : ""}
                        </span>
                      </TableCell>

                      {/* Supported Protocol */}
                      <TableCell className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] inline-flex items-center gap-1 ${
                            cust.connectionType === "HTTP"
                              ? "bg-cyan-50 text-cyan-800 border border-cyan-200"
                              : cust.connectionType === "SMPP"
                              ? "bg-purple-50 text-purple-800 border border-purple-200"
                              : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          }`}
                        >
                          {cust.connectionType === "HTTP" && <KeyRound className="w-3 h-3" />}
                          {cust.connectionType === "SMPP" && <Radio className="w-3 h-3" />}
                          {cust.connectionType === "BOTH" && <ArrowRightLeft className="w-3 h-3" />}
                          {cust.connectionType}
                        </span>
                      </TableCell>

                      {/* Active API Key ID */}
                      <TableCell className="py-3 px-3">
                        {primaryKey ? (
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[10px] border border-slate-200">
                              {primaryKey.apiKeyId.slice(0, 16)}...
                            </span>
                            <button
                              onClick={() => handleCopy(primaryKey.apiKeyId, primaryKey.id)}
                              className="text-slate-400 hover:text-slate-800 p-0.5 rounded hover:bg-slate-100 transition-colors"
                              title="Copy API Key ID"
                            >
                              {copiedKey === primaryKey.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            {activeKeys.length > 1 && (
                              <span className="text-[10px] text-slate-400 font-mono">
                                (+{activeKeys.length - 1})
                              </span>
                            )}
                          </div>
                        ) : cust.connectionType === "SMPP" ? (
                          <span className="text-slate-500 font-mono text-[10px]">SMPP Bind Auth</span>
                        ) : (
                          <Link
                            href={`/customers/${cust.id}`}
                            className="text-amber-600 hover:underline text-[10px] font-mono flex items-center gap-1"
                          >
                            <AlertTriangle className="w-3 h-3" />
                            No keys (Generate)
                          </Link>
                        )}
                      </TableCell>

                      {/* IP Whitelist */}
                      <TableCell className="py-3 px-3">
                        {hasWhitelist ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded text-[10px] border border-emerald-200">
                            <ShieldCheck className="w-3 h-3 text-emerald-600" />
                            {cust.allowedIps!.length} {cust.allowedIps!.length === 1 ? "IP" : "IPs"} Enforced
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-[10px]">
                            <Globe className="w-3 h-3 text-slate-400" />
                            Open Ingress
                          </span>
                        )}
                      </TableCell>

                      {/* Max Ingress TPS */}
                      <TableCell className="py-3 px-3 font-bold text-slate-900">
                        <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200">
                          {cust.maximumTPS || 50} TPS
                        </span>
                      </TableCell>

                      {/* Daily Traffic Limit */}
                      <TableCell className="py-3 px-3 text-slate-600">
                        {cust.apiConfiguration?.dailyTrafficLimit &&
                        cust.apiConfiguration.dailyTrafficLimit > 0 ? (
                          <span>{formatNumber(cust.apiConfiguration.dailyTrafficLimit)} SMS</span>
                        ) : (
                          <span className="text-slate-400">Unlimited</span>
                        )}
                      </TableCell>

                      {/* Webhook DLR */}
                      <TableCell className="py-3 px-3">
                        {hasWebhook ? (
                          <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Configured
                          </span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </TableCell>

                      {/* Status */}
                      <TableCell className="py-3 px-3">
                        <StatusBadge status={cust.accountStatus} />
                      </TableCell>

                      {/* Action */}
                      <TableCell className="py-3 px-3 text-right font-sans">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="outline"
                            size="xs"
                            onClick={() => setSelectedCust(cust)}
                            className="h-7 px-2 text-[11px] font-mono"
                          >
                            <Terminal className="w-3 h-3 mr-1 text-slate-600" />
                            Specs
                          </Button>
                          <Button asChild variant="ghost-primary" size="xs" className="h-7 px-2 text-[11px]">
                            <Link href={`/customers/${cust.id}`}>
                              Manage Links
                            </Link>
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

      {/* Downstream Connectivity Guide Banner */}
      <Card className="p-4 bg-gradient-to-r from-slate-900 to-slate-800 text-white font-mono text-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-sm font-sans">
                Wholesale Customer Connection Specs (WebstudioSMS Ingress)
              </span>
            </div>
            <p className="text-[11px] text-slate-300">
              Downstream aggregators, enterprise apps, and EJOIN EIMS Gateways connect via HTTP REST API or SMPP v3.4.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="bg-slate-800 border border-slate-700 px-2.5 py-1 rounded text-[11px] text-slate-300">
              Ingress Base URL: <strong className="text-cyan-400">{API_BASE_URL}</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-3 pt-3 border-t border-slate-700 text-[11px]">
          <div className="bg-slate-800/80 p-2 rounded border border-slate-700/60">
            <span className="text-slate-400 block text-[10px]">1. AUTHENTICATION</span>
            <code className="text-cyan-300">Authorization: Bearer &lt;SECRET&gt;</code>
          </div>
          <div className="bg-slate-800/80 p-2 rounded border border-slate-700/60">
            <span className="text-slate-400 block text-[10px]">2. SEND SMS ENDPOINT</span>
            <code className="text-cyan-300">POST /api/v1/sms/send</code>
          </div>
          <div className="bg-slate-800/80 p-2 rounded border border-slate-700/60">
            <span className="text-slate-400 block text-[10px]">3. CHECK BALANCE</span>
            <code className="text-cyan-300">GET /api/v1/account/balance</code>
          </div>
          <div className="bg-slate-800/80 p-2 rounded border border-slate-700/60">
            <span className="text-slate-400 block text-[10px]">4. DELIVERY REPORT (DLR)</span>
            <code className="text-cyan-300">GET /api/v1/sms/:messageId</code>
          </div>
        </div>
      </Card>

      {/* Connection Specs Modal */}
      {selectedCust && (
        <Modal
          isOpen={Boolean(selectedCust)}
          onClose={() => setSelectedCust(null)}
          title={`Gateway Integration: ${selectedCust.displayName} (${selectedCust.customerCode})`}
          subtitle="Connection endpoints, authorization parameters, and integration guide"
          maxWidth="2xl"
        >
          <div className="space-y-4 text-xs font-mono">
            {/* Quick Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded border border-slate-200">
              <div>
                <span className="text-slate-400 text-[10px] block">CUSTOMER CODE</span>
                <strong className="text-slate-800">{selectedCust.customerCode}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">CONNECTION TYPE</span>
                <strong className="text-blue-700">{selectedCust.connectionType}</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">INGRESS TPS</span>
                <strong className="text-emerald-700">{selectedCust.maximumTPS || 50} TPS Max</strong>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] block">ACCOUNT STATUS</span>
                <StatusBadge status={selectedCust.accountStatus} size="sm" />
              </div>
            </div>

            {/* Ingress Endpoints */}
            <div className="space-y-1.5">
              <span className="font-bold text-slate-800 text-xs font-sans block">
                WebstudioSMS HTTP REST Endpoints
              </span>
              <div className="space-y-1 bg-slate-900 text-slate-100 p-3 rounded font-mono text-[11px]">
                <div className="flex justify-between items-center py-0.5 border-b border-slate-800">
                  <span className="text-emerald-400 font-bold">POST</span>
                  <span className="text-slate-300">{API_BASE_URL}/sms/send</span>
                  <span className="text-slate-400 text-[10px]">Submit SMS</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-slate-800">
                  <span className="text-blue-400 font-bold">GET</span>
                  <span className="text-slate-300">{API_BASE_URL}/sms/:messageId</span>
                  <span className="text-slate-400 text-[10px]">Message Status</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-slate-800">
                  <span className="text-blue-400 font-bold">GET</span>
                  <span className="text-slate-300">{API_BASE_URL}/account/balance</span>
                  <span className="text-slate-400 text-[10px]">Wallet Balance</span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-blue-400 font-bold">GET</span>
                  <span className="text-slate-300">{API_BASE_URL}/account/profile</span>
                  <span className="text-slate-400 text-[10px]">Account Profile</span>
                </div>
              </div>
            </div>

            {/* Active API Keys */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800 text-xs font-sans">
                  Active API Credentials ({selectedCust.apiCredentials?.length || 0})
                </span>
                <Link
                  href={`/customers/${selectedCust.id}`}
                  className="text-blue-600 hover:underline text-[11px] font-sans"
                >
                  Manage Keys in Profile &rarr;
                </Link>
              </div>

              {selectedCust.apiCredentials && selectedCust.apiCredentials.length > 0 ? (
                <div className="space-y-1 bg-slate-50 p-2.5 rounded border border-slate-200">
                  {selectedCust.apiCredentials.map((key) => (
                    <div
                      key={key.id}
                      className="flex items-center justify-between py-1 border-b border-slate-200 last:border-0"
                    >
                      <div>
                        <span className="font-bold text-slate-800">{key.name}</span>
                        <span className="text-slate-400 ml-2">({key.apiKeyId})</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="xs"
                          onClick={() => handleCopy(key.apiKeyId, key.id)}
                          className="h-6 text-[10px]"
                        >
                          {copiedKey === key.id ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          Copy Key ID
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-800 text-[11px]">
                  No API credentials have been created yet for this customer. Go to{" "}
                  <Link href={`/customers/${selectedCust.id}`} className="underline font-bold">
                    Customer Profile &rarr; HTTP API Keys
                  </Link>{" "}
                  to generate one.
                </div>
              )}
            </div>

            {/* Sample cURL Request */}
            <div className="space-y-1.5">
              <span className="font-bold text-slate-800 text-xs font-sans block">
                Sample Customer HTTP cURL Request
              </span>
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
                <button
                  onClick={() =>
                    handleCopy(
                      `curl -X POST ${API_BASE_URL}/sms/send \\\n  -H "Authorization: Bearer <CUSTOMER_API_SECRET>" \\\n  -H "Content-Type: application/json" \\\n  -d '{"to": "8801712345678", "sender": "WEBSTUDIOSMS", "message": "Hello from WebstudioSMS SMS Gateway!"}'`,
                      "curl-modal"
                    )
                  }
                  className="absolute top-2 right-2 text-slate-400 hover:text-white p-1 rounded bg-slate-800"
                  title="Copy cURL snippet"
                >
                  {copiedKey === "curl-modal" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-200 font-sans">
              <Button asChild variant="dark" size="sm">
                <Link href={`/customers/${selectedCust.id}`}>
                  Open Full Customer Management &rarr;
                </Link>
              </Button>
              <Button variant="outline" size="sm" onClick={() => setSelectedCust(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
