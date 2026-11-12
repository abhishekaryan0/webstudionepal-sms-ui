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

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Upstream Supplier</span>
        </button>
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
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80 font-mono">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search supplier, country, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 font-mono">
          <span className="text-slate-500 text-[11px]">Protocol:</span>
          <select
            value={protocolFilter}
            onChange={(e) => setProtocolFilter(e.target.value)}
            className="py-1 px-2 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500"
          >
            <option value="ALL">All Protocols</option>
            <option value="HTTP">HTTP API Providers</option>
            <option value="SMPP">SMPP Server Links</option>
          </select>
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-sans">Supplier Name & ID</th>
                <th className="py-2.5 px-3">Country</th>
                <th className="py-2.5 px-3">Protocol</th>
                <th className="py-2.5 px-3">Endpoint</th>
                <th className="py-2.5 px-3">Link Status</th>
                <th className="py-2.5 px-3">Latency</th>
                <th className="py-2.5 px-3">Live TPS</th>
                <th className="py-2.5 px-3">Daily SMS</th>
                <th className="py-2.5 px-3">Delivery Rate</th>
                <th className="py-2.5 px-3">Prepaid Balance</th>
                <th className="py-2.5 px-3">Cost / SMS</th>
                <th className="py-2.5 px-3 text-right font-sans">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSuppliers.map((sup) => (
                <tr key={sup.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/suppliers/${sup.id}`}
                      className="font-bold text-blue-600 hover:underline block"
                    >
                      {sup.name}
                    </Link>
                    <span className="text-[10px] text-slate-400 font-mono">{sup.id}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{sup.country}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        sup.protocol === "HTTP"
                          ? "bg-cyan-100 text-cyan-800"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {sup.protocol}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 max-w-[170px] truncate" title={sup.endpoint}>
                    {sup.endpoint}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={sup.connectionStatus} />
                  </td>
                  <td className="py-2.5 px-3 text-slate-800 font-bold">{sup.latencyMs}ms</td>
                  <td className="py-2.5 px-3 text-slate-900 font-bold">{sup.currentTps} TPS</td>
                  <td className="py-2.5 px-3 text-slate-700">{formatNumber(sup.dailyTraffic)}</td>
                  <td className="py-2.5 px-3 text-emerald-600 font-bold">
                    {sup.deliverySuccessRate.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">
                    {formatCurrency(sup.balance, sup.currency)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 font-semibold">
                    ${sup.costPerSms.toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handlePing(sup.id, sup.name)}
                        disabled={pingingId === sup.id}
                        className="px-2 py-1 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition flex items-center gap-1 disabled:opacity-50"
                        title="Ping Upstream Heartbeat"
                      >
                        <RotateCw className={`w-3 h-3 ${pingingId === sup.id ? "animate-spin" : ""}`} />
                        <span>Ping</span>
                      </button>
                      <Link
                        href={`/suppliers/${sup.id}`}
                        className="px-2 py-1 text-[10px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                      >
                        Manage
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
              <input
                type="text"
                placeholder="e.g. Nepal Telecom Direct"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Country / Region</label>
              <input
                type="text"
                placeholder="e.g. Nepal"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Protocol</label>
              <select
                value={formData.protocol}
                onChange={(e) => setFormData({ ...formData, protocol: e.target.value as any })}
                className="w-full p-2 border border-slate-200 rounded-md"
              >
                <option value="HTTP">HTTP REST API</option>
                <option value="SMPP">SMPP Server Client</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Auth Type</label>
              <select
                value={formData.authType}
                onChange={(e) => setFormData({ ...formData, authType: e.target.value as any })}
                className="w-full p-2 border border-slate-200 rounded-md"
              >
                <option value="ApiKey">API Key Header</option>
                <option value="Bearer">Bearer JWT</option>
                <option value="Basic">Basic Auth</option>
                <option value="SMPP_Credentials">SMPP Bind Auth</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Cost Per SMS ($)</label>
              <input
                type="number"
                step="0.0001"
                value={formData.costPerSms}
                onChange={(e) => setFormData({ ...formData, costPerSms: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="font-mono">
            <label className="block text-slate-600 font-semibold mb-1">API Endpoint / Send URL *</label>
            <input
              type="text"
              placeholder="https://api.nepalsms.net/v2/sms/bulk"
              value={formData.endpoint}
              onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
              className="w-full p-2 border border-slate-200 rounded-md"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Auth Username</label>
              <input
                type="text"
                placeholder="salesboostify_gw"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Auth Secret / API Key</label>
              <input
                type="password"
                placeholder="••••••••••••"
                value={formData.apiKey}
                onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">TPS Limit</label>
              <input
                type="number"
                value={formData.tpsLimit}
                onChange={(e) => setFormData({ ...formData, tpsLimit: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Timeout (ms)</label>
              <input
                type="number"
                value={formData.timeoutMs}
                onChange={(e) => setFormData({ ...formData, timeoutMs: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Max Retries</label>
              <input
                type="number"
                value={formData.retryCount}
                onChange={(e) => setFormData({ ...formData, retryCount: Number(e.target.value) })}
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
              Save Supplier Link
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
