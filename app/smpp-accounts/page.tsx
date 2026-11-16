"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Terminal,
  Search,
  Plus,
  Radio,
  Copy,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ShieldAlert,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { BindType } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SmppAccountsPage() {
  const { smppAccounts, customers, addSmppAccount } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    customerId: customers[0]?.id || "CUST-101",
    systemId: "",
    password: "",
    bindType: "Transceiver" as BindType,
    maxSessions: 4,
    tpsLimit: 150,
    allowedIps: "103.45.67.89",
    allowedSenderIds: "INFO, ALERT, BOOSTIFY",
    allowedDestinations: "977*",
    status: "Active" as "Active" | "Suspended" | "Offline",
  });

  const filteredAccounts = smppAccounts.filter(
    (a) =>
      a.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.allowedIps.some((ip) => ip.includes(searchTerm))
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.systemId) {
      toast.error("Please enter a System ID");
      return;
    }

    const customer = customers.find((c) => c.id === formData.customerId);

    addSmppAccount({
      systemId: formData.systemId.toLowerCase(),
      customerId: formData.customerId,
      customerName: customer?.name || "Wholesale Gateway",
      host: "smpp.salesboostify.com",
      port: 2775,
      bindType: formData.bindType,
      maxSessions: Number(formData.maxSessions) || 4,
      activeSessions: 0,
      tpsLimit: Number(formData.tpsLimit) || 150,
      allowedIps: formData.allowedIps.split(",").map((s) => s.trim()),
      allowedSenderIds: formData.allowedSenderIds.split(",").map((s) => s.trim()),
      allowedDestinations: formData.allowedDestinations.split(",").map((s) => s.trim()),
      status: formData.status,
    });

    toast.success(`SMPP Account '${formData.systemId}' provisioned successfully!`, {
      description: "Host: smpp.salesboostify.com:2775. Port listening for customer bind.",
    });

    setIsCreateModalOpen(false);
    setFormData({
      customerId: customers[0]?.id || "CUST-101",
      systemId: "",
      password: "",
      bindType: "Transceiver",
      maxSessions: 4,
      tpsLimit: 150,
      allowedIps: "103.45.67.89",
      allowedSenderIds: "INFO, ALERT, BOOSTIFY",
      allowedDestinations: "977*",
      status: "Active",
    });
  };

  const copyConnectionSnippet = (systemId: string) => {
    const text = `SMPP Host: smpp.salesboostify.com\nPort: 2775\nSystem ID: ${systemId}\nBind Type: Transceiver (SMPP v3.4)`;
    navigator.clipboard.writeText(text);
    toast.success("Copied SMPP connection details to clipboard");
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Wholesale SMPP Account Management
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              PORT 2775 LISTENING
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage SMPP server credentials for EJOIN EIMS, Kannel gateways, and external aggregators
          </p>
        </div>

        <Button
          onClick={() => setIsCreateModalOpen(true)}
          size="sm" className="self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Provision SMPP System ID</span>
        </Button>
      </div>

      {/* Connection Endpoint Banner */}
      <div className="bg-slate-900 text-slate-200 border border-slate-800 rounded-lg p-4 font-mono text-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 status-pulse-green"></span>
            <strong className="text-white text-sm">Sales Boostify SMPP Server Ingress</strong>
          </div>
          <p className="text-slate-400 text-[11px]">
            Wholesale customers connect directly via TCP/IP to our carrier switching daemon on port 2775.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 bg-slate-950 p-2.5 rounded border border-slate-800 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px]">HOST:</span>
            <strong className="text-blue-400">smpp.salesboostify.com</strong>
          </div>
          <div className="border-l border-slate-800 pl-3">
            <span className="text-slate-500 block text-[10px]">PORT:</span>
            <strong className="text-emerald-400">2775</strong>
          </div>
          <div className="border-l border-slate-800 pl-3">
            <span className="text-slate-500 block text-[10px]">PROTO:</span>
            <span className="text-slate-300">SMPP v3.4</span>
          </div>
        </div>
      </div>

      {/* Search and Table */}
      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between">
          <div className="relative w-72">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by System ID, customer or IP..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            {filteredAccounts.length} Configured Accounts
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left">
            <TableHeader className="bg-slate-100 text-slate-600 font-mono text-[11px] uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">System ID</TableHead>
                <TableHead className="py-2.5 px-3">Customer Company</TableHead>
                <TableHead className="py-2.5 px-3">Host & Port</TableHead>
                <TableHead className="py-2.5 px-3">Bind Type</TableHead>
                <TableHead className="py-2.5 px-3">Sessions (Act/Max)</TableHead>
                <TableHead className="py-2.5 px-3">TPS Limit</TableHead>
                <TableHead className="py-2.5 px-3">Whitelisted IPs</TableHead>
                <TableHead className="py-2.5 px-3">Last Connected</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 font-mono text-[11px]">
              {filteredAccounts.map((acc) => (
                <TableRow key={acc.id} className="hover:bg-slate-50/80 transition">
                  <TableCell className="py-2.5 px-3">
                    <span className="font-bold text-blue-600 block">{acc.systemId}</span>
                    <span className="text-[10px] text-slate-400">{acc.id}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/customers/${acc.customerId}`}
                      className="font-semibold text-slate-800 hover:text-blue-600"
                    >
                      {acc.customerName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">
                    {acc.host}:{acc.port}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                      {acc.bindType}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    {acc.activeSessions > 0 ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-pulse-green"></span>
                        {acc.activeSessions} / {acc.maxSessions}
                      </span>
                    ) : (
                      <span className="text-slate-400">0 / {acc.maxSessions}</span>
                    )}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                    {acc.tpsLimit} TPS
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600 max-w-[150px] truncate" title={acc.allowedIps.join(", ")}>
                    {acc.allowedIps.join(", ")}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">
                    {acc.lastConnected.includes("T") ? acc.lastConnected.slice(11, 19) : acc.lastConnected}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={acc.status} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right">
                    <Button
                      onClick={() => copyConnectionSnippet(acc.systemId)}
                      variant="ghost" size="icon-xs"
                      title="Copy Connection Config"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Provision SMPP Account Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Provision Customer SMPP Account"
        subtitle="Generates System ID and bind permissions on port 2775 for client gateway platforms"
        maxWidth="lg"
      >
        <form onSubmit={handleCreate} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-600 font-semibold mb-1">Select Customer Company *</label>
            <Select value={formData.customerId} onValueChange={(v) => setFormData({ ...formData, customerId: v })}>
              <SelectTrigger className="w-full font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} ({c.id} - {c.platformName})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">System ID (Login) *</label>
              <Input
                type="text"
                placeholder="e.g. ejoin_nepal_trx"
                value={formData.systemId}
                onChange={(e) => setFormData({ ...formData, systemId: e.target.value })}
                className="w-full font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">SMPP Password *</label>
              <Input
                type="password"
                placeholder="••••••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Bind Mode</label>
              <Select value={formData.bindType} onValueChange={(v) => setFormData({ ...formData, bindType: v as BindType })}>
                <SelectTrigger className="w-full font-mono">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Transceiver">Transceiver (TRX)</SelectItem>
                  <SelectItem value="Transmitter">Transmitter (TX)</SelectItem>
                  <SelectItem value="Receiver">Receiver (RX)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">Max Sessions</label>
              <Input
                type="number"
                value={formData.maxSessions}
                onChange={(e) => setFormData({ ...formData, maxSessions: Number(e.target.value) })}
                className="w-full font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1">TPS Limit</label>
              <Input
                type="number"
                value={formData.tpsLimit}
                onChange={(e) => setFormData({ ...formData, tpsLimit: Number(e.target.value) })}
                className="w-full font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Whitelisted Remote IPs (Comma-separated)</label>
            <Input
              type="text"
              placeholder="e.g. 103.45.67.89, 103.45.67.90"
              value={formData.allowedIps}
              onChange={(e) => setFormData({ ...formData, allowedIps: e.target.value })}
              className="w-full font-mono"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <Button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              variant="ghost"
            >
              Cancel
            </Button>
            <Button
              type="submit"
            >
              Create Account
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
