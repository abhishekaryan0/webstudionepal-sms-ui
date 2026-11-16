"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Users,
  Radio,
  KeyRound,
  Terminal,
  Shield,
  Layers,
  FileText,
  Wallet,
  Receipt,
  FileSpreadsheet,
  History,
  Activity,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Globe,
  Plus,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { Modal } from "@/components/ui/modal";
import { formatCurrency, formatNumber, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const customerId = params?.id as string;

  const {
    customers,
    smppAccounts,
    smppSessions,
    httpAccounts,
    messages,
    dlrRecords,
    wallets,
    transactions,
    customerPricing,
    routingRules,
    smppLogs,
    disconnectSmppSession,
    regenerateApiKey,
    adjustWalletBalance,
  } = useAppData();

  const customer = customers.find((c) => c.id === customerId) || customers[0];
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  // Modals
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [walletAmount, setWalletAmount] = useState(1000);
  const [walletReason, setWalletReason] = useState("Wholesale prepayment top-up");

  // Interconnected filtered records for this customer
  const custSmppAccounts = smppAccounts.filter((a) => a.customerId === customer.id);
  const custSessions = smppSessions.filter((s) => s.customerId === customer.id);
  const custHttpAccounts = httpAccounts.filter((h) => h.customerId === customer.id);
  const custMessages = messages.filter((m) => m.customerId === customer.id);
  const custDlr = dlrRecords.filter((d) => d.customerId === customer.id);
  const custWallet = wallets.find((w) => w.customerId === customer.id);
  const custTransactions = transactions.filter((t) => t.customerId === customer.id);
  const custPricing = customerPricing.filter((p) => p.customerId === customer.id);
  const custLogs = smppLogs.filter((l) => l.customerId === customer.id);

  const tabs = [
    { id: "overview", label: "1. Overview", icon: Users },
    { id: "connectivity", label: "2. Connectivity", icon: Globe },
    { id: "smpp", label: "3. SMPP Accounts", icon: Terminal, count: custSmppAccounts.length },
    { id: "http", label: "4. HTTP Accounts", icon: KeyRound, count: custHttpAccounts.length },
    { id: "sessions", label: "5. Active Sessions", icon: Radio, count: custSessions.filter(s => s.status === "Bound").length },
    { id: "routing", label: "6. Routing", icon: Activity },
    { id: "pricing", label: "7. Pricing", icon: FileSpreadsheet },
    { id: "traffic", label: "8. SMS Traffic", icon: Layers, count: custMessages.length },
    { id: "dlr", label: "9. Delivery Reports", icon: FileText },
    { id: "wallet", label: "10. Wallet & Ledger", icon: Wallet },
    { id: "logs", label: "11. Logs", icon: History },
  ];

  const handleWalletAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    adjustWalletBalance(customer.id, Number(walletAmount), "Credit Deposit", walletReason);
    toast.success(`Deposited ${formatCurrency(Number(walletAmount))} to ${customer.name}`);
    setIsWalletModalOpen(false);
  };

  const handleDisconnectSession = (sessionId: string) => {
    disconnectSmppSession(sessionId);
    toast.warning(`Terminated bind session ${sessionId}`);
  };

  const handleRegenKey = (id: string) => {
    const newKey = regenerateApiKey(id);
    toast.success("Generated new API secret key", { description: newKey });
  };

  return (
    <div className="space-y-5">
      {/* Back button & Customer Header */}
      <div className="flex flex-col gap-2">
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-mono"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to All Customers
        </Link>

        <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-lg font-mono">
              {customer.code.slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">{customer.name}</h1>
                <StatusBadge status={customer.status} />
                <span className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-semibold">
                  {customer.id}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5 flex flex-wrap items-center gap-3">
                <span>Platform: <strong className="text-slate-700">{customer.platformName}</strong></span>
                <span>&bull;</span>
                <span>Country: <strong>{customer.country}</strong></span>
                <span>&bull;</span>
                <span>NOC Contact: <strong>{customer.contactPerson} ({customer.email})</strong></span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start md:self-auto">
            <Button
              onClick={() => setIsWalletModalOpen(true)}
              variant="success" size="sm"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Add Wallet Credit</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* 11 Tabs Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList variant="line" className="bg-white rounded-t-lg px-2 overflow-x-auto navy-scroll font-mono">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.id} value={tab.id}>
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="text-[10px] px-1.5 rounded font-mono bg-slate-100 text-slate-600 group-data-[state=active]:bg-blue-600 group-data-[state=active]:text-white">
                    {tab.count}
                  </span>
                )}
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {/* Tab Contents */}
      <div className="bg-white border border-slate-200 border-t-0 rounded-b-lg p-5 shadow-xs min-h-[450px]">
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                title="Current Balance"
                value={formatCurrency(customer.balance, customer.currency)}
                subtitle={`Limit: ${formatCurrency(customer.creditLimit, customer.currency)}`}
                icon={Wallet}
                highlightColor="emerald"
              />
              <StatCard
                title="Active SMPP Sessions"
                value={`${custSessions.filter(s => s.status === "Bound").length} Binds`}
                subtitle="Port 2775 Transceiver"
                icon={Radio}
                highlightColor="blue"
              />
              <StatCard
                title="Current TPS"
                value={`${customer.currentTps} / ${customer.maxTps}`}
                subtitle="Rate Limit Window"
                icon={Zap}
                highlightColor="amber"
              />
              <StatCard
                title="Lifetime SMS Volume"
                value={formatNumber(customer.totalSms)}
                subtitle="Wholesale Termination"
                icon={Layers}
                highlightColor="purple"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-200">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 font-mono text-xs">
                <h3 className="font-bold text-slate-900 uppercase text-[11px] text-blue-600">
                  Wholesale Gateway Profile
                </h3>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Customer ID:</span>
                    <strong className="text-slate-900">{customer.id}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Account Code:</span>
                    <strong className="text-slate-900">{customer.code}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Platform Model:</span>
                    <span>{customer.platformName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Ingress Protocols:</span>
                    <span>{customer.connectionType}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Allowed Prefixes:</span>
                    <span>{customer.allowedDestinations.join(", ")}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Registered Since:</span>
                    <span>{formatDateTime(customer.createdAt)}</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3 font-mono text-xs">
                <h3 className="font-bold text-slate-900 uppercase text-[11px] text-emerald-600">
                  NOC Contact & Escalation Matrix
                </h3>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Lead Contact:</span>
                    <strong>{customer.contactPerson}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Operations Email:</span>
                    <span>{customer.email}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Urgent Phone:</span>
                    <span>{customer.phone}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-400">Billing Currency:</span>
                    <span>{customer.currency} (USD Settlements)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">NOC SLA Level:</span>
                    <span className="text-emerald-700 font-bold">24x7 Tier-1 Carrier SLA</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CONNECTIVITY */}
        {activeTab === "connectivity" && (
          <div className="space-y-5 text-xs font-mono">
            <div className="bg-slate-900 text-slate-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-bold text-white text-sm">Sales Boostify SMPP Server Ingress (Port 2775)</span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">ONLINE</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block mb-0.5">Primary SMPP Host:</span>
                  <code className="text-blue-400 font-bold text-sm bg-slate-950 px-2 py-1 rounded block">
                    smpp.salesboostify.com
                  </code>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Primary SMPP Port:</span>
                  <code className="text-emerald-400 font-bold text-sm bg-slate-950 px-2 py-1 rounded block">
                    2775 (Cleartext / TLS Optional)
                  </code>
                </div>
              </div>
              <div className="text-[11px] text-slate-400">
                Supports bind_transmitter, bind_receiver, and bind_transceiver specifications (SMPP v3.4 compliant). Compatible with EJOIN EIMS, Kannel, Jasmin, and custom carrier gateways.
              </div>
            </div>

            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="font-bold text-slate-800 text-sm">HTTP REST Wholesale Ingress (v1)</span>
                <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 text-[10px] font-bold">ACTIVE</span>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="text-slate-500 block mb-0.5">Send SMS Endpoint (POST):</span>
                  <code className="text-slate-900 bg-slate-100 p-2 rounded block">
                    https://api.salesboostify.com/v1/sms/send
                  </code>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Customer Delivery Callback (DLR Webhook):</span>
                  <code className="text-slate-900 bg-slate-100 p-2 rounded block">
                    {custHttpAccounts[0]?.callbackUrl || "Not configured"}
                  </code>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: SMPP ACCOUNTS */}
        {activeTab === "smpp" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono font-bold text-xs uppercase text-slate-700">
                Configured SMPP System IDs
              </h3>
              <Link
                href="/smpp-accounts"
                className="text-xs text-blue-600 font-mono hover:underline flex items-center gap-1"
              >
                SMPP Accounts Console &rarr;
              </Link>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left">
                <TableHeader className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">System ID</TableHead>
                    <TableHead className="py-2.5 px-3">Bind Type</TableHead>
                    <TableHead className="py-2.5 px-3">Max Sessions</TableHead>
                    <TableHead className="py-2.5 px-3">Active Binds</TableHead>
                    <TableHead className="py-2.5 px-3">TPS Limit</TableHead>
                    <TableHead className="py-2.5 px-3">Allowed Source IPs</TableHead>
                    <TableHead className="py-2.5 px-3">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {custSmppAccounts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-slate-400">
                        No SMPP accounts configured for this customer.
                      </TableCell>
                    </TableRow>
                  ) : (
                    custSmppAccounts.map((acc) => (
                      <TableRow key={acc.id} className="hover:bg-slate-50">
                        <TableCell className="py-2.5 px-3 font-bold text-blue-600">{acc.systemId}</TableCell>
                        <TableCell className="py-2.5 px-3">{acc.bindType}</TableCell>
                        <TableCell className="py-2.5 px-3">{acc.maxSessions}</TableCell>
                        <TableCell className="py-2.5 px-3 text-emerald-600 font-bold">{acc.activeSessions} Active</TableCell>
                        <TableCell className="py-2.5 px-3 font-bold">{acc.tpsLimit} TPS</TableCell>
                        <TableCell className="py-2.5 px-3 text-slate-500">{acc.allowedIps.join(", ")}</TableCell>
                        <TableCell className="py-2.5 px-3"><StatusBadge status={acc.status} /></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* TAB 4: HTTP ACCOUNTS */}
        {activeTab === "http" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono font-bold text-xs uppercase text-slate-700">
                HTTP API Credentials & Credentials Management
              </h3>
              <Link
                href="/http-accounts"
                className="text-xs text-blue-600 font-mono hover:underline flex items-center gap-1"
              >
                HTTP Accounts Console &rarr;
              </Link>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {custHttpAccounts.length === 0 ? (
                <div className="p-6 text-center text-slate-400 border border-slate-200 rounded-lg">
                  No HTTP API account configured for this customer.
                </div>
              ) : (
                custHttpAccounts.map((acc) => (
                  <div key={acc.id} className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">{acc.username}</span>
                        <StatusBadge status={acc.status} />
                      </div>
                      <Button
                        onClick={() => handleRegenKey(acc.id)}
                        variant="dark" size="xs"
                      >
                        Regenerate API Key
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
                      <div>
                        <span className="text-slate-400 block mb-0.5">Masked Secret Key:</span>
                        <code className="bg-white p-2 border border-slate-200 rounded block text-slate-800">
                          {acc.apiKey.slice(0, 10)}••••••••••••••••
                        </code>
                      </div>
                      <div>
                        <span className="text-slate-400 block mb-0.5">TPS Ceiling:</span>
                        <code className="bg-white p-2 border border-slate-200 rounded block text-slate-800">
                          {acc.tpsLimit} TPS (HTTP Rate Limiter)
                        </code>
                      </div>
                    </div>

                    <div>
                      <span className="text-slate-400 block mb-0.5">Whitelisted Ingress IP Addresses:</span>
                      <span className="text-slate-700">{acc.ipWhitelist.join(", ")}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 5: ACTIVE SESSIONS */}
        {activeTab === "sessions" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-mono font-bold text-xs uppercase text-slate-700">
                Live SMPP Port 2775 Binds
              </h3>
              <Link
                href="/sessions"
                className="text-xs text-blue-600 font-mono hover:underline flex items-center gap-1"
              >
                Global Sessions Monitor &rarr;
              </Link>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left">
                <TableHeader className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">Session ID</TableHead>
                    <TableHead className="py-2.5 px-3">Remote Client IP</TableHead>
                    <TableHead className="py-2.5 px-3">Bind Type</TableHead>
                    <TableHead className="py-2.5 px-3">Connected At</TableHead>
                    <TableHead className="py-2.5 px-3">Last Packet</TableHead>
                    <TableHead className="py-2.5 px-3">Current TPS</TableHead>
                    <TableHead className="py-2.5 px-3">Status</TableHead>
                    <TableHead className="py-2.5 px-3 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
                  {custSessions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-6 text-slate-400">
                        No active SMPP sessions for this customer.
                      </TableCell>
                    </TableRow>
                  ) : (
                    custSessions.map((sess) => (
                      <TableRow key={sess.id} className="hover:bg-slate-50">
                        <TableCell className="py-2.5 px-3 font-bold text-blue-600">{sess.sessionId}</TableCell>
                        <TableCell className="py-2.5 px-3">{sess.remoteIp}</TableCell>
                        <TableCell className="py-2.5 px-3">{sess.bindType}</TableCell>
                        <TableCell className="py-2.5 px-3 text-slate-500">{sess.connectedAt.slice(11, 19)}</TableCell>
                        <TableCell className="py-2.5 px-3 text-slate-500">{sess.lastActivity.slice(11, 19)}</TableCell>
                        <TableCell className="py-2.5 px-3 font-bold text-slate-900">{sess.currentTps} TPS</TableCell>
                        <TableCell className="py-2.5 px-3"><StatusBadge status={sess.status} /></TableCell>
                        <TableCell className="py-2.5 px-3 text-right">
                          {sess.status === "Bound" ? (
                            <Button
                              onClick={() => handleDisconnectSession(sess.sessionId)}
                              variant="soft-destructive" size="xs" className="text-[10px]"
                            >
                              Disconnect
                            </Button>
                          ) : (
                            <span className="text-slate-400 text-[10px]">Disconnected</span>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* TAB 6: ROUTING */}
        {activeTab === "routing" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Assigned Routing Priority for {customer.name}
            </h3>
            <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="font-bold text-slate-900 text-sm">Target Route: Nepal Direct Premium (RG-NP-01)</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">PRIORITY 1</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Primary Upstream:</span>
                  <strong className="text-slate-800">Nepal SMS Provider (HTTP API v2)</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Automatic Failover:</span>
                  <strong className="text-slate-800">South Asia Carrier Transit (HTTP)</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Failover Threshold:</span>
                  <strong className="text-amber-700">3,500ms Timeout / 3 Retries</strong>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: PRICING */}
        {activeTab === "pricing" && (
          <div className="space-y-4">
            <h3 className="font-mono font-bold uppercase text-slate-700 text-xs">
              Wholesale Selling Rate Deck
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left font-mono">
                <TableHeader className="bg-slate-100 text-slate-600 text-[11px] uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2.5 px-3">Destination Country</TableHead>
                    <TableHead className="py-2.5 px-3">Network Operator</TableHead>
                    <TableHead className="py-2.5 px-3">Traffic Category</TableHead>
                    <TableHead className="py-2.5 px-3">Selling Rate / SMS</TableHead>
                    <TableHead className="py-2.5 px-3">Currency</TableHead>
                    <TableHead className="py-2.5 px-3">Last Modified</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 text-[11px]">
                  {custPricing.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-6 text-slate-400">
                        Using default global rate card ($0.0145 / SMS).
                      </TableCell>
                    </TableRow>
                  ) : (
                    custPricing.map((prc) => (
                      <TableRow key={prc.id} className="hover:bg-slate-50">
                        <TableCell className="py-2.5 px-3 font-bold text-slate-900">{prc.country}</TableCell>
                        <TableCell className="py-2.5 px-3">{prc.operator}</TableCell>
                        <TableCell className="py-2.5 px-3">{prc.trafficType}</TableCell>
                        <TableCell className="py-2.5 px-3 font-bold text-blue-600">${prc.ratePerSms.toFixed(4)}</TableCell>
                        <TableCell className="py-2.5 px-3">{prc.currency}</TableCell>
                        <TableCell className="py-2.5 px-3 text-slate-400">{formatDateTime(prc.updatedAt)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* TAB 8: SMS TRAFFIC */}
        {activeTab === "traffic" && (
          <div className="space-y-4">
            <h3 className="font-mono font-bold uppercase text-slate-700 text-xs">
              Recent Message Traffic from {customer.name}
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left font-mono text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Internal ID</TableHead>
                    <TableHead className="py-2 px-3">Customer Ref</TableHead>
                    <TableHead className="py-2 px-3">Destination</TableHead>
                    <TableHead className="py-2 px-3">Supplier Msg ID</TableHead>
                    <TableHead className="py-2 px-3">Cost / Charge</TableHead>
                    <TableHead className="py-2 px-3">Status</TableHead>
                    <TableHead className="py-2 px-3 text-right">Inspect</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {custMessages.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-6 text-slate-400">
                        No recent message traffic captured for this customer.
                      </TableCell>
                    </TableRow>
                  ) : (
                    custMessages.map((msg) => (
                      <TableRow key={msg.internalMessageId} className="hover:bg-slate-50">
                        <TableCell className="py-2 px-3 font-bold text-blue-600">{msg.internalMessageId}</TableCell>
                        <TableCell className="py-2 px-3 text-slate-500">{msg.customerMessageRef}</TableCell>
                        <TableCell className="py-2 px-3 font-bold text-slate-800">{msg.destinationNumber}</TableCell>
                        <TableCell className="py-2 px-3 text-blue-700 font-bold">{msg.supplierMessageId}</TableCell>
                        <TableCell className="py-2 px-3">${msg.sellingPrice.toFixed(4)}</TableCell>
                        <TableCell className="py-2 px-3"><StatusBadge status={msg.deliveryStatus} /></TableCell>
                        <TableCell className="py-2 px-3 text-right">
                          <Button
                            onClick={() => setSelectedMessage(msg)}
                            variant="link" className="h-auto p-0"
                          >
                            Inspect
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* TAB 9: DLR */}
        {activeTab === "dlr" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Delivery Reports Dispatched to Customer
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Internal Msg ID</TableHead>
                    <TableHead className="py-2 px-3">Supplier ID</TableHead>
                    <TableHead className="py-2 px-3">Destination</TableHead>
                    <TableHead className="py-2 px-3">Supplier DLR</TableHead>
                    <TableHead className="py-2 px-3">Normalized Status</TableHead>
                    <TableHead className="py-2 px-3">Client Callback</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {custDlr.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-6 text-slate-400">
                        No DLRs logged for this customer.
                      </TableCell>
                    </TableRow>
                  ) : (
                    custDlr.map((dlr) => (
                      <TableRow key={dlr.id} className="hover:bg-slate-50">
                        <TableCell className="py-2 px-3 font-bold text-blue-600">{dlr.internalMessageId}</TableCell>
                        <TableCell className="py-2 px-3 text-slate-700">{dlr.supplierMessageId}</TableCell>
                        <TableCell className="py-2 px-3">{dlr.destination}</TableCell>
                        <TableCell className="py-2 px-3 text-slate-700">{dlr.supplierStatus}</TableCell>
                        <TableCell className="py-2 px-3"><StatusBadge status={dlr.normalizedStatus} /></TableCell>
                        <TableCell className="py-2 px-3 text-emerald-700 font-bold">{dlr.customerNotificationStatus} ({dlr.customerNotificationType})</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* TAB 10: WALLET & TRANSACTIONS */}
        {activeTab === "wallet" && (
          <div className="space-y-5 font-mono text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="border border-slate-200 rounded-lg p-4 bg-emerald-50">
                <span className="text-emerald-800 text-[11px] font-semibold uppercase">Current Balance</span>
                <div className="text-2xl font-bold text-emerald-900 mt-1">
                  {formatCurrency(custWallet?.balance || customer.balance)}
                </div>
                <span className="text-[10px] text-emerald-700 mt-0.5 block">Prepaid Available Credit</span>
              </div>
              <div className="border border-slate-200 rounded-lg p-4 bg-blue-50">
                <span className="text-blue-800 text-[11px] font-semibold uppercase">Credit Limit</span>
                <div className="text-2xl font-bold text-blue-900 mt-1">
                  {formatCurrency(custWallet?.creditLimit || customer.creditLimit)}
                </div>
                <span className="text-[10px] text-blue-700 mt-0.5 block">Approved Credit Ceiling</span>
              </div>
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50">
                <span className="text-slate-600 text-[11px] font-semibold uppercase">Credit Used</span>
                <div className="text-2xl font-bold text-slate-900 mt-1">
                  {formatCurrency(custWallet?.creditUsed || 0)}
                </div>
                <span className="text-[10px] text-slate-500 mt-0.5 block">Outstanding Exposure</span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <h4 className="font-bold uppercase text-slate-800 text-xs">
                  Financial Ledger & Transaction History
                </h4>
                <Button
                  onClick={() => setIsWalletModalOpen(true)}
                  variant="success" size="xs"
                >
                  Adjust Balance / Top-Up
                </Button>
              </div>

              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <Table className="w-full text-xs text-left text-[11px]">
                  <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                    <TableRow>
                      <TableHead className="py-2 px-3">Transaction ID</TableHead>
                      <TableHead className="py-2 px-3">Type</TableHead>
                      <TableHead className="py-2 px-3">Amount</TableHead>
                      <TableHead className="py-2 px-3">Balance After</TableHead>
                      <TableHead className="py-2 px-3">Reference & Reason</TableHead>
                      <TableHead className="py-2 px-3">Timestamp</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100">
                    {custTransactions.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-6 text-slate-400">
                          No transactions found.
                        </TableCell>
                      </TableRow>
                    ) : (
                      custTransactions.map((tx) => (
                        <TableRow key={tx.id} className="hover:bg-slate-50">
                          <TableCell className="py-2 px-3 font-bold text-blue-600">{tx.id}</TableCell>
                          <TableCell className="py-2 px-3 font-semibold text-slate-800">{tx.type}</TableCell>
                          <TableCell className={`py-2 px-3 font-bold ${tx.amount >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
                            {tx.amount >= 0 ? `+${formatCurrency(tx.amount)}` : formatCurrency(tx.amount)}
                          </TableCell>
                          <TableCell className="py-2 px-3 font-bold text-slate-900">{formatCurrency(tx.balanceAfter)}</TableCell>
                          <TableCell className="py-2 px-3 text-slate-600">{tx.reference} - {tx.description}</TableCell>
                          <TableCell className="py-2 px-3 text-slate-400">{formatDateTime(tx.timestamp)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 11: LOGS */}
        {activeTab === "logs" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Raw Protocol Communication Logs
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Timestamp</TableHead>
                    <TableHead className="py-2 px-3">System ID</TableHead>
                    <TableHead className="py-2 px-3">Command</TableHead>
                    <TableHead className="py-2 px-3">Status Code</TableHead>
                    <TableHead className="py-2 px-3">Details / PDU Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {custLogs.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-6 text-slate-400">
                        No log records found for this customer.
                      </TableCell>
                    </TableRow>
                  ) : (
                    custLogs.map((log) => (
                      <TableRow key={log.id} className="hover:bg-slate-50">
                        <TableCell className="py-2 px-3 text-slate-400">{log.timestamp.slice(11, 19)}</TableCell>
                        <TableCell className="py-2 px-3 font-bold text-blue-600">{log.systemId}</TableCell>
                        <TableCell className="py-2 px-3 font-semibold text-slate-800">{log.command}</TableCell>
                        <TableCell className="py-2 px-3 text-emerald-700 font-bold">{log.commandStatus}</TableCell>
                        <TableCell className="py-2 px-3 text-slate-600">{log.details}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>

      {/* Adjust Wallet Modal */}
      <Modal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        title={`Adjust Credit Wallet for ${customer.name}`}
        subtitle="Credits will be added immediately and logged in the financial audit ledger"
        maxWidth="md"
      >
        <form onSubmit={handleWalletAdjust} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Top-Up Amount ($ USD) *</label>
            <Input
              type="number"
              step="0.01"
              value={walletAmount}
              onChange={(e) => setWalletAmount(Number(e.target.value))}
              className="w-full font-mono text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Payment Reference / Note *</label>
            <Input
              type="text"
              value={walletReason}
              onChange={(e) => setWalletReason(e.target.value)}
              className="w-full"
              required
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button
              type="button"
              onClick={() => setIsWalletModalOpen(false)}
              variant="ghost"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="success"
            >
              Confirm Balance Adjustment
            </Button>
          </div>
        </form>
      </Modal>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
