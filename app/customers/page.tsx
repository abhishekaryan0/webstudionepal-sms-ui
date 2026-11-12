"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Plus,
  Filter,
  ArrowUpRight,
  Shield,
  Radio,
  Terminal,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  MoreVertical,
  ExternalLink,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { Customer, ConnectionType, AccountStatus } from "@/types";

export default function CustomersPage() {
  const { customers, addCustomer, updateCustomer } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [connectionFilter, setConnectionFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    platformName: "EJOIN EIMS Gateway v4.2",
    code: "",
    country: "Nepal",
    contactPerson: "",
    email: "",
    phone: "",
    currency: "USD",
    connectionType: "Both" as ConnectionType,
    maxTps: 100,
    creditLimit: 5000,
    balance: 1000,
    status: "Active" as AccountStatus,
    allowedDestinations: "Nepal (+977), India (+91)",
  });

  const filteredCustomers = customers.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.platformName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesConn = connectionFilter === "ALL" || c.connectionType === connectionFilter;
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesConn && matchesStatus;
  });

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.code) {
      toast.error("Please fill in company name and customer code");
      return;
    }

    addCustomer({
      name: formData.name,
      platformName: formData.platformName,
      code: formData.code.toUpperCase(),
      country: formData.country,
      contactPerson: formData.contactPerson || "Lead Engineer",
      email: formData.email || `noc@${formData.code.toLowerCase()}.com`,
      phone: formData.phone || "+977-9800000000",
      currency: formData.currency,
      connectionType: formData.connectionType,
      maxTps: Number(formData.maxTps) || 100,
      creditLimit: Number(formData.creditLimit) || 5000,
      balance: Number(formData.balance) || 0,
      status: formData.status,
      allowedDestinations: formData.allowedDestinations.split(",").map((s) => s.trim()),
    });

    toast.success(`Customer ${formData.name} added successfully!`, {
      description: `Assigned ID and initialized wallet balance of ${formatCurrency(formData.balance)}`,
    });
    setIsAddModalOpen(false);
    setFormData({
      name: "",
      platformName: "EJOIN EIMS Gateway v4.2",
      code: "",
      country: "Nepal",
      contactPerson: "",
      email: "",
      phone: "",
      currency: "USD",
      connectionType: "Both",
      maxTps: 100,
      creditLimit: 5000,
      balance: 1000,
      status: "Active",
      allowedDestinations: "Nepal (+977), India (+91)",
    });
  };

  const handleToggleStatus = (id: string, currentStatus: AccountStatus) => {
    const nextStatus: AccountStatus = currentStatus === "Active" ? "Suspended" : "Active";
    updateCustomer(id, { status: nextStatus });
    toast.info(`Customer status updated to ${nextStatus}`);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Wholesale Customer Management
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {customers.length} Downstream Operators
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage SMS gateway operators, EJOIN EIMS nodes, aggregators, and wholesale resellers
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Provision New Customer</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by company, code, EJOIN platform..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-xs"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-mono text-[11px]">Protocol:</span>
            <select
              value={connectionFilter}
              onChange={(e) => setConnectionFilter(e.target.value)}
              className="py-1 px-2 border border-slate-200 rounded-md font-mono text-xs focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">All Protocols</option>
              <option value="SMPP">SMPP Server Only</option>
              <option value="HTTP">HTTP API Only</option>
              <option value="Both">Both (SMPP & HTTP)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-mono text-[11px]">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="py-1 px-2 border border-slate-200 rounded-md font-mono text-xs focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Rate Limited">Rate Limited</option>
            </select>
          </div>
        </div>
      </div>

      {/* Customers Data Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Customer ID & Code</th>
                <th className="py-2.5 px-3">Company & Platform</th>
                <th className="py-2.5 px-3">Country</th>
                <th className="py-2.5 px-3">Connection</th>
                <th className="py-2.5 px-3">Active Binds</th>
                <th className="py-2.5 px-3">Live TPS / Max</th>
                <th className="py-2.5 px-3">Total SMS</th>
                <th className="py-2.5 px-3">Balance / Credit Limit</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-8 text-slate-400 font-mono">
                    No wholesale customers match the query.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-2.5 px-3">
                      <Link
                        href={`/customers/${cust.id}`}
                        className="font-bold text-blue-600 hover:underline block"
                      >
                        {cust.id}
                      </Link>
                      <span className="text-[10px] text-slate-400 block">{cust.code}</span>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <Link
                        href={`/customers/${cust.id}`}
                        className="font-semibold text-slate-800 hover:text-blue-600"
                      >
                        {cust.name}
                      </Link>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {cust.platformName}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {cust.country}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                          cust.connectionType === "Both"
                            ? "bg-purple-100 text-purple-800"
                            : cust.connectionType === "SMPP"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-cyan-100 text-cyan-800"
                        }`}
                      >
                        {cust.connectionType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {cust.activeSmppSessions > 0 ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-pulse-green"></span>
                          {cust.activeSmppSessions} Binds
                        </span>
                      ) : (
                        <span className="text-slate-400">0 Binds</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3">
                      <strong className="text-slate-900">{cust.currentTps}</strong>
                      <span className="text-slate-400 text-[10px]"> / {cust.maxTps} TPS</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">
                      {formatNumber(cust.totalSms)}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">
                        {formatCurrency(cust.balance, cust.currency)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Limit: {formatCurrency(cust.creditLimit, cust.currency)}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={cust.status} />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/customers/${cust.id}`}
                          className="px-2 py-1 text-[11px] font-sans font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                        >
                          Details
                        </Link>
                        <button
                          onClick={() => handleToggleStatus(cust.id, cust.status)}
                          className="px-2 py-1 text-[11px] font-sans text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded"
                          title="Toggle Account Status"
                        >
                          {cust.status === "Active" ? "Suspend" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Provision Wholesale Gateway Customer"
        subtitle="Registers an upstream/downstream telecom account for SMPP bind or HTTP API termination"
        maxWidth="xl"
      >
        <form onSubmit={handleCreateCustomer} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Company Name *</label>
              <input
                type="text"
                placeholder="e.g. Kathmandu Telecom Gateway"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Customer Code *</label>
              <input
                type="text"
                placeholder="e.g. KTM_GW"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md uppercase font-mono focus:ring-1 focus:ring-blue-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Downstream Platform</label>
              <input
                type="text"
                placeholder="e.g. EJOIN EIMS v4.2.8 / Kannel"
                value={formData.platformName}
                onChange={(e) => setFormData({ ...formData, platformName: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Country / Headquarters</label>
              <input
                type="text"
                placeholder="e.g. Nepal"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Contact Person</label>
              <input
                type="text"
                placeholder="Ramesh Sharma"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">NOC Email</label>
              <input
                type="email"
                placeholder="noc@operator.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Phone / WhatsApp</label>
              <input
                type="text"
                placeholder="+977-9801234567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Connection Protocol</label>
              <select
                value={formData.connectionType}
                onChange={(e) => setFormData({ ...formData, connectionType: e.target.value as ConnectionType })}
                className="w-full p-2 border border-slate-200 rounded-md font-mono"
              >
                <option value="Both">Both (SMPP & HTTP)</option>
                <option value="SMPP">SMPP Server Only</option>
                <option value="HTTP">HTTP API Only</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Max TPS Ceiling</label>
              <input
                type="number"
                value={formData.maxTps}
                onChange={(e) => setFormData({ ...formData, maxTps: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Credit Limit ($)</label>
              <input
                type="number"
                value={formData.creditLimit}
                onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                className="w-full p-2 border border-slate-200 rounded-md font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Initial Wallet Prepay Deposit ($)</label>
            <input
              type="number"
              value={formData.balance}
              onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
              className="w-full p-2 border border-slate-200 rounded-md font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Allowed Destinations (Comma-separated)</label>
            <input
              type="text"
              value={formData.allowedDestinations}
              onChange={(e) => setFormData({ ...formData, allowedDestinations: e.target.value })}
              className="w-full p-2 border border-slate-200 rounded-md font-mono"
            />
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
              Confirm Provisioning
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
