"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Globe,
  Search,
  Plus,
  Server,
  Zap,
  Activity,
  ArrowRightLeft,
  DollarSign,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCw,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Modal } from "@/components/ui/modal";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { Supplier } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SuppliersPage() {
  const { suppliers, addSupplier, testSupplierConnection } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [protocolFilter, setProtocolFilter] = useState("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [pingingId, setPingingId] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    country: "Nepal",
    protocol: "HTTP" as "HTTP" | "SMPP",
    endpoint: "https://api.nepalsms.net/v2/sms/bulk",
    apiBaseUrl: "https://api.nepalsms.net/v2",
    sendEndpoint: "/sms/bulk",
    dlrCallbackUrl: "https://api.salesboostify.com/v1/supplier/dlr",
    authType: "ApiKey" as "Bearer" | "Basic" | "ApiKey" | "SMPP_Credentials",
    username: "salesboostify_gw",
    apiKey: "••••••••••••",
    defaultSenderId: "BOOSTIFY",
    costPerSms: 0.0092,
    currency: "USD",
    balance: 10000,
    tpsLimit: 200,
    timeoutMs: 3500,
    retryCount: 3,
    status: "Active" as "Active" | "Maintenance" | "Disabled",
    connectionStatus: "Connected" as "Connected" | "Degraded" | "Disconnected" | "Testing",
  });

  const filteredSuppliers = suppliers.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProto = protocolFilter === "ALL" || s.protocol === protocolFilter;
    return matchesSearch && matchesProto;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) {
      toast.error("Please enter a supplier name");
      return;
    }

    addSupplier({
      name: formData.name,
      country: formData.country,
      protocol: formData.protocol,
      endpoint: formData.endpoint,
      apiBaseUrl: formData.apiBaseUrl,
      sendEndpoint: formData.sendEndpoint,
      dlrCallbackUrl: formData.dlrCallbackUrl,
      authType: formData.authType,
      username: formData.username,
      apiKey: formData.apiKey,
      defaultSenderId: formData.defaultSenderId,
      costPerSms: Number(formData.costPerSms) || 0.01,
      currency: formData.currency,
      balance: Number(formData.balance) || 5000,
      tpsLimit: Number(formData.tpsLimit) || 150,
      timeoutMs: Number(formData.timeoutMs) || 3000,
      retryCount: Number(formData.retryCount) || 2,
      status: formData.status,
      connectionStatus: "Connected",
    });

    toast.success(`Upstream Supplier '${formData.name}' created!`);
    setIsAddModalOpen(false);
  };

  const handlePing = async (id: string, name: string) => {
    setPingingId(id);
    try {
      const res = await testSupplierConnection(id);
      toast.success(`Heartbeat ping to ${name} successful!`, {
        description: `Upstream response: ${res.status} in ${res.latency}ms latency`,
      });
    } catch {
      toast.error(`Heartbeat to ${name} timed out`);
    } finally {
      setPingingId(null);
    }
  };

  const totalBalance = suppliers.reduce((acc, s) => acc + s.balance, 0);
  const totalDailyTraffic = suppliers.reduce((acc, s) => acc + s.dailyTraffic, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Upstream Supplier & Gateway Carriers
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {suppliers.length} Upstream Links
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Initial primary provider: Nepal SMS Provider (HTTP API v2) & international transit routes
          </p>
        </div>

        <Button
          onClick={() => setIsAddModalOpen(true)}
          size="sm" className="self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Upstream Supplier</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Primary Nepal Provider"
          value="Connected"
          subtitle="api.nepalsms.net (38ms)"
          icon={Globe}
          highlightColor="emerald"
        />
        <StatCard
          title="Total Upstream Balance"
          value={formatCurrency(totalBalance)}
          subtitle="Prepaid Carrier Deposits"
          icon={DollarSign}
          highlightColor="blue"
        />
        <StatCard
          title="Daily Dispatched SMS"
          value={formatNumber(totalDailyTraffic)}
          subtitle="Upstream Termination"
          icon={Activity}
          highlightColor="amber"
        />
        <StatCard
          title="Avg Upstream Success"
          value="98.5%"
          subtitle="DLR DELIVRD Ack Rate"
          icon={CheckCircle2}
          highlightColor="purple"
        />
      </div>

      {/* Filter and Search */}
      <Card className="p-3 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80 font-mono">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search supplier, country, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3"
          />
        </div>

        <div className="flex items-center gap-2 font-mono">
          <span className="text-slate-500 text-[11px]">Protocol:</span>
          <Select value={protocolFilter} onValueChange={(v) => setProtocolFilter(v)}>
            <SelectTrigger className="h-7 w-auto min-w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Protocols</SelectItem>
              <SelectItem value="HTTP">HTTP API Providers</SelectItem>
              <SelectItem value="SMPP">SMPP Server Links</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Suppliers Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Supplier Name & ID</TableHead>
                <TableHead className="py-2.5 px-3">Country</TableHead>
                <TableHead className="py-2.5 px-3">Protocol</TableHead>
                <TableHead className="py-2.5 px-3">Endpoint</TableHead>
                <TableHead className="py-2.5 px-3">Link Status</TableHead>
                <TableHead className="py-2.5 px-3">Latency</TableHead>
                <TableHead className="py-2.5 px-3">Live TPS</TableHead>
                <TableHead className="py-2.5 px-3">Daily SMS</TableHead>
                <TableHead className="py-2.5 px-3">Delivery Rate</TableHead>
                <TableHead className="py-2.5 px-3">Prepaid Balance</TableHead>
                <TableHead className="py-2.5 px-3">Cost / SMS</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filteredSuppliers.map((sup) => (
                <TableRow key={sup.id} className="hover:bg-slate-50/80 transition">
                  <TableCell className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/suppliers/${sup.id}`}
                      className="font-bold text-blue-600 hover:underline block"
                    >
                      {sup.name}
                    </Link>
                    <span className="text-[10px] text-slate-400 font-mono">{sup.id}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{sup.country}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        sup.protocol === "HTTP"
                          ? "bg-cyan-100 text-cyan-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {sup.protocol}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600 max-w-[170px] truncate" title={sup.endpoint}>
                    {sup.endpoint}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={sup.connectionStatus} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-800 font-bold">{sup.latencyMs}ms</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-900 font-bold">{sup.currentTps} TPS</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{formatNumber(sup.dailyTraffic)}</TableCell>
                  <TableCell className="py-2.5 px-3 text-emerald-600 font-bold">
                    {sup.deliverySuccessRate.toFixed(1)}%
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                    {formatCurrency(sup.balance, sup.currency)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700 font-semibold">
                    ${sup.costPerSms.toFixed(4)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        onClick={() => handlePing(sup.id, sup.name)}
                        disabled={pingingId === sup.id}
                        variant="secondary" size="xs" className="text-[10px]"
                        title="Ping Upstream Heartbeat"
                      >
                        <RotateCw className={`w-3 h-3 ${pingingId === sup.id ? "animate-spin" : ""}`} />
                        <span>Ping</span>
                      </Button>
                      <Button asChild variant="ghost-primary" size="xs" className="text-[10px]">
                        <Link href={`/suppliers/${sup.id}`}>
                          Manage
                        </Link>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Add Supplier Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Configure Upstream SMS Supplier"
        subtitle="Establish connection to carrier, aggregators, or local provider API"
        maxWidth="xl"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs font-sans">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Supplier Name *</label>
              <Input
                type="text"
                placeholder="e.g. Nepal Telecom Direct"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Country / Region</label>
              <Input
                type="text"
                placeholder="e.g. Nepal"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Protocol</label>
              <Select value={formData.protocol} onValueChange={(v) => setFormData({ ...formData, protocol: v as any })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="HTTP">HTTP REST API</SelectItem>
                  <SelectItem value="SMPP">SMPP Server Client</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Auth Type</label>
              <Select value={formData.authType} onValueChange={(v) => setFormData({ ...formData, authType: v as any })}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ApiKey">API Key Header</SelectItem>
                  <SelectItem value="Bearer">Bearer JWT</SelectItem>
                  <SelectItem value="Basic">Basic Auth</SelectItem>
                  <SelectItem value="SMPP_Credentials">SMPP Bind Auth</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Cost Per SMS ($)</label>
              <Input
                type="number"
                step="0.0001"
                value={formData.costPerSms}
                onChange={(e) => setFormData({ ...formData, costPerSms: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          <div className="font-mono">
            <label className="block text-slate-600 font-semibold mb-1">API Endpoint / Send URL *</label>
            <Input
              type="text"
              placeholder="https://api.nepalsms.net/v2/sms/bulk"
              value={formData.endpoint}
              onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
              className="w-full"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Auth Username</label>
              <Input
                type="text"
                placeholder="salesboostify_gw"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Auth Secret / API Key</label>
              <Input
                type="password"
                placeholder="••••••••••••"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">TPS Limit</label>
              <Input
                type="number"
                value={formData.tpsLimit}
                onChange={(e) => setFormData({ ...formData, tpsLimit: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Timeout (ms)</label>
              <Input
                type="number"
                value={formData.timeoutMs}
                onChange={(e) => setFormData({ ...formData, timeoutMs: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Max Retries</label>
              <Input
                type="number"
                value={formData.retryCount}
                onChange={(e) => setFormData({ ...formData, retryCount: Number(e.target.value) })}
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
              Save Supplier Link
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
