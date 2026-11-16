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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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

        <Button
          onClick={() => setIsAddModalOpen(true)}
          size="sm" className="self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Provision New Customer</span>
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <Card className="p-3 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search by company, code, EJOIN platform..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 font-mono"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-mono text-[11px]">Protocol:</span>
            <Select value={connectionFilter} onValueChange={(v) => setConnectionFilter(v)}>
              <SelectTrigger className="font-mono h-7 w-auto min-w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Protocols</SelectItem>
                <SelectItem value="SMPP">SMPP Server Only</SelectItem>
                <SelectItem value="HTTP">HTTP API Only</SelectItem>
                <SelectItem value="Both">Both (SMPP & HTTP)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 font-mono text-[11px]">Status:</span>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
              <SelectTrigger className="font-mono h-7 w-auto min-w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Suspended">Suspended</SelectItem>
                <SelectItem value="Rate Limited">Rate Limited</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Customers Data Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left">
            <TableHeader className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Customer ID & Code</TableHead>
                <TableHead className="py-2.5 px-3">Company & Platform</TableHead>
                <TableHead className="py-2.5 px-3">Country</TableHead>
                <TableHead className="py-2.5 px-3">Connection</TableHead>
                <TableHead className="py-2.5 px-3">Active Binds</TableHead>
                <TableHead className="py-2.5 px-3">Live TPS / Max</TableHead>
                <TableHead className="py-2.5 px-3">Total SMS</TableHead>
                <TableHead className="py-2.5 px-3">Balance / Credit Limit</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center py-8 text-slate-400 font-mono">
                    No wholesale customers match the query.
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((cust) => (
                  <TableRow key={cust.id} className="hover:bg-slate-50/80 transition">
                    <TableCell className="py-2.5 px-3">
                      <Link
                        href={`/customers/${cust.id}`}
                        className="font-bold text-blue-600 hover:underline block"
                      >
                        {cust.id}
                      </Link>
                      <span className="text-[10px] text-slate-400 block">{cust.code}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans">
                      <Link
                        href={`/customers/${cust.id}`}
                        className="font-semibold text-slate-800 hover:text-blue-600"
                      >
                        {cust.name}
                      </Link>
                      <span className="block text-[10px] text-slate-400 font-mono">
                        {cust.platformName}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">
                      {cust.country}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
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
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      {cust.activeSmppSessions > 0 ? (
                        <span className="text-emerald-600 font-bold flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-pulse-green"></span>
                          {cust.activeSmppSessions} Binds
                        </span>
                      ) : (
                        <span className="text-slate-400">0 Binds</span>
                      )}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <strong className="text-slate-900">{cust.currentTps}</strong>
                      <span className="text-slate-400 text-[10px]"> / {cust.maxTps} TPS</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">
                      {formatNumber(cust.totalSms)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <div className="font-bold text-slate-900">
                        {formatCurrency(cust.balance, cust.currency)}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Limit: {formatCurrency(cust.creditLimit, cust.currency)}
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={cust.status} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button asChild variant="ghost-primary" size="xs">
                          <Link href={`/customers/${cust.id}`}>
                            Details
                          </Link>
                        </Button>
                        <Button
                          onClick={() => handleToggleStatus(cust.id, cust.status)}
                          variant="ghost" size="xs"
                          title="Toggle Account Status"
                        >
                          {cust.status === "Active" ? "Suspend" : "Activate"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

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
              <Input
                type="text"
                placeholder="e.g. Kathmandu Telecom Gateway"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Customer Code *</label>
              <Input
                type="text"
                placeholder="e.g. KTM_GW"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full uppercase font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Downstream Platform</label>
              <Input
                type="text"
                placeholder="e.g. EJOIN EIMS v4.2.8 / Kannel"
                value={formData.platformName}
                onChange={(e) => setFormData({ ...formData, platformName: e.target.value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Country / Headquarters</label>
              <Input
                type="text"
                placeholder="e.g. Nepal"
                value={formData.country}
                onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Contact Person</label>
              <Input
                type="text"
                placeholder="Ramesh Sharma"
                value={formData.contactPerson}
                onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">NOC Email</label>
              <Input
                type="email"
                placeholder="noc@operator.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Phone / WhatsApp</label>
              <Input
                type="text"
                placeholder="+977-9801234567"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Connection Protocol</label>
              <Select value={formData.connectionType} onValueChange={(v) => setFormData({ ...formData, connectionType: v as ConnectionType })}>
                <SelectTrigger className="w-full font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Both">Both (SMPP & HTTP)</SelectItem>
                  <SelectItem value="SMPP">SMPP Server Only</SelectItem>
                  <SelectItem value="HTTP">HTTP API Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Max TPS Ceiling</label>
              <Input
                type="number"
                value={formData.maxTps}
                onChange={(e) => setFormData({ ...formData, maxTps: Number(e.target.value) })}
                className="w-full font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Credit Limit ($)</label>
              <Input
                type="number"
                value={formData.creditLimit}
                onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                className="w-full font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Initial Wallet Prepay Deposit ($)</label>
            <Input
              type="number"
              value={formData.balance}
              onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) })}
              className="w-full font-mono"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Allowed Destinations (Comma-separated)</label>
            <Input
              type="text"
              value={formData.allowedDestinations}
              onChange={(e) => setFormData({ ...formData, allowedDestinations: e.target.value })}
              className="w-full font-mono"
            />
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
              Confirm Provisioning
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
