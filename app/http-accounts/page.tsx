"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  KeyRound,
  Search,
  Plus,
  RefreshCw,
  Copy,
  ShieldAlert,
  Terminal,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";

export default function HttpAccountsPage() {
  const {
    httpAccounts,
    customers,
    addHttpAccount,
    regenerateApiKey,
    toggleHttpAccountStatus,
  } = useAppData();

  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form
  const [formData, setFormData] = useState({
    customerId: customers[0]?.id || "CUST-101",
    username: "",
    tpsLimit: 100,
    ipWhitelist: "103.45.67.89",
    callbackUrl: "https://customer-gateway.com/api/dlr",
    status: "Active" as "Active" | "Revoked" | "Suspended",
  });

  const filteredAccounts = httpAccounts.filter(
    (a) =>
      a.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.ipWhitelist.some((ip) => ip.includes(searchTerm))
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username) {
      toast.error("Please enter an API username");
      return;
    }

    const customer = customers.find((c) => c.id === formData.customerId);
    const randomHex = Math.random().toString(36).substring(2, 12);
    const newApiKey = `sb_live_${formData.username}_${randomHex}`;

    addHttpAccount({
      customerId: formData.customerId,
      customerName: customer?.name || "Wholesale Gateway",
      username: formData.username.toLowerCase(),
      apiKey: newApiKey,
      endpoint: "https://api.salesboostify.com/v1/sms/send",
      tpsLimit: Number(formData.tpsLimit) || 100,
      ipWhitelist: formData.ipWhitelist.split(",").map((s) => s.trim()),
      callbackUrl: formData.callbackUrl,
      status: formData.status,
    });

    toast.success(`HTTP API Account '${formData.username}' generated!`, {
      description: `Generated Secret Key: ${newApiKey}`,
    });

    setIsCreateModalOpen(false);
    setFormData({
      customerId: customers[0]?.id || "CUST-101",
      username: "",
      tpsLimit: 100,
      ipWhitelist: "103.45.67.89",
      callbackUrl: "https://customer-gateway.com/api/dlr",
      status: "Active",
    });
  };

  const handleRegen = (id: string, username: string) => {
    const key = regenerateApiKey(id);
    toast.success(`Regenerated API Secret Key for ${username}`, {
      description: `New key: ${key}`,
    });
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  };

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
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage REST API keys, rate limits, IP whitelists, and DLR callback webhooks
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Generate API Account</span>
        </button>
      </div>

      {/* API Endpoint Documentation Banner */}
      <div className="bg-slate-900 text-slate-200 rounded-lg p-4 font-mono text-xs space-y-2 border border-slate-800">
        <div className="flex items-center justify-between">
          <span className="font-bold text-white text-sm">Wholesale HTTP Dispatch Endpoint</span>
          <span className="text-blue-400 font-bold">HTTPS POST &bull; 443</span>
        </div>
        <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex items-center justify-between">
          <code className="text-emerald-400">POST https://api.salesboostify.com/v1/sms/send</code>
          <button
            onClick={() => handleCopy("https://api.salesboostify.com/v1/sms/send", "API Endpoint")}
            className="text-slate-400 hover:text-white"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by API username, customer or IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md text-xs font-mono focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            {filteredAccounts.length} API Accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">API Username</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">API Key (Masked)</th>
                <th className="py-2.5 px-3">TPS Limit</th>
                <th className="py-2.5 px-3">Requests / SMS</th>
                <th className="py-2.5 px-3">IP Whitelist</th>
                <th className="py-2.5 px-3">Last Request</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredAccounts.map((acc) => (
                <tr key={acc.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-2.5 px-3">
                    <span className="font-bold text-blue-600 block">{acc.username}</span>
                    <span className="text-[10px] text-slate-400">{acc.id}</span>
                  </td>
                  <td className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/customers/${acc.customerId}`}
                      className="font-semibold text-slate-800 hover:text-blue-600"
                    >
                      {acc.customerName}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">
                      {acc.apiKey.slice(0, 10)}••••••••
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">
                    {acc.tpsLimit} TPS
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">
                    {formatNumber(acc.requestCount)} / {formatNumber(acc.smsCount)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 max-w-[140px] truncate" title={acc.ipWhitelist.join(", ")}>
                    {acc.ipWhitelist.join(", ")}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">
                    {acc.lastRequest.includes("T") ? acc.lastRequest.slice(11, 19) : acc.lastRequest}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={acc.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleRegen(acc.id, acc.username)}
                        className="px-2 py-1 text-[10px] font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded transition"
                        title="Regenerate API Secret"
                      >
                        Rotate Key
                      </button>
                      <button
                        onClick={() => toggleHttpAccountStatus(acc.id)}
                        className="px-2 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-50 rounded transition"
                      >
                        {acc.status === "Active" ? "Revoke" : "Activate"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Provision API Account Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Provision Customer HTTP REST Account"
        subtitle="Generates API key credentials and rate limit parameters for wholesale API integration"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs font-sans">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Customer *</label>
            <select
              value={formData.customerId}
              onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
              className="w-full p-2 border border-slate-200 rounded-md font-mono"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.id})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">API Username (Identifier) *</label>
              <input
                type="text"
                placeholder="e.g. ejoin_rest_user"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">TPS Ceiling Limit</label>
              <input
                type="number"
                value={formData.tpsLimit}
                onChange={(e) => setFormData({ ...formData, tpsLimit: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="font-mono">
            <label className="block text-slate-600 font-semibold mb-1">Whitelisted Ingress IP Addresses</label>
            <input
              type="text"
              placeholder="e.g. 103.45.67.89, 103.45.67.92"
              value={formData.ipWhitelist}
              onChange={(e) => setFormData({ ...formData, ipWhitelist: e.target.value })}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>

          <div className="font-mono">
            <label className="block text-slate-600 font-semibold mb-1">Customer DLR Webhook Callback URL</label>
            <input
              type="url"
              placeholder="https://customer-platform.com/api/dlr"
              value={formData.callbackUrl}
              onChange={(e) => setFormData({ ...formData, callbackUrl: e.target.value })}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-md font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700 shadow-sm"
            >
              Generate Credentials
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
