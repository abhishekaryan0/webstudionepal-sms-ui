"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Lock,
  Globe,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface IpRule {
  id: string;
  customerId: string;
  customerName: string;
  ipAddress: string;
  protocol: "SMPP (2775)" | "HTTP API (443)" | "Both";
  description: string;
  status: "Allowed" | "Blocked";
  addedAt: string;
}

const INITIAL_IP_RULES: IpRule[] = [
  {
    id: "IP-101",
    customerId: "CUST-101",
    customerName: "EJOIN Gateway Nepal",
    ipAddress: "103.45.67.89",
    protocol: "Both",
    description: "Primary EJOIN EIMS gateway cluster node 1 (Kathmandu DC)",
    status: "Allowed",
    addedAt: "2024-03-10T08:30:00Z",
  },
  {
    id: "IP-102",
    customerId: "CUST-101",
    customerName: "EJOIN Gateway Nepal",
    ipAddress: "103.45.67.90",
    protocol: "SMPP (2775)",
    description: "Secondary EJOIN failover node",
    status: "Allowed",
    addedAt: "2024-03-10T08:30:00Z",
  },
  {
    id: "IP-103",
    customerId: "CUST-102",
    customerName: "ABC Telecom Solutions",
    ipAddress: "115.110.45.22",
    protocol: "Both",
    description: "Kannel SMPP Box Mumbai DC",
    status: "Allowed",
    addedAt: "2024-01-15T11:20:00Z",
  },
  {
    id: "IP-104",
    customerId: "CUST-103",
    customerName: "Global SMS Aggregator",
    ipAddress: "202.165.88.10",
    protocol: "SMPP (2775)",
    description: "Singapore Equinix Tier-3 Carrier Node",
    status: "Allowed",
    addedAt: "2023-11-05T14:45:00Z",
  },
  {
    id: "IP-105",
    customerId: "CUST-106",
    customerName: "Apex Carrier Exchange",
    ipAddress: "194.170.80.5",
    protocol: "HTTP API (443)",
    description: "Dubai HTTP API Gateway",
    status: "Blocked",
    addedAt: "2024-06-01T10:00:00Z",
  },
];

export default function IpWhitelistPage() {
  const { customers } = useAppData();
  const [ipRules, setIpRules] = useState<IpRule[]>(INITIAL_IP_RULES);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    customerId: customers[0]?.id || "CUST-101",
    ipAddress: "",
    protocol: "Both" as "SMPP (2775)" | "HTTP API (443)" | "Both",
    description: "",
  });

  const filteredRules = ipRules.filter(
    (r) =>
      r.ipAddress.includes(searchTerm) ||
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.ipAddress) {
      toast.error("Please enter an IP address or subnet");
      return;
    }

    const customer = customers.find((c) => c.id === formData.customerId);
    const newRule: IpRule = {
      id: `IP-${100 + ipRules.length + 1}`,
      customerId: formData.customerId,
      customerName: customer?.name || "Wholesale Gateway",
      ipAddress: formData.ipAddress,
      protocol: formData.protocol,
      description: formData.description || "Authorized gateway node",
      status: "Allowed",
      addedAt: new Date().toISOString(),
    };

    setIpRules([newRule, ...ipRules]);
    toast.success(`Whitelisted IP ${formData.ipAddress} for ${newRule.customerName}`);
    setIsAddModalOpen(false);
    setFormData({
      customerId: customers[0]?.id || "CUST-101",
      ipAddress: "",
      protocol: "Both",
      description: "",
    });
  };

  const handleToggleBlock = (id: string) => {
    setIpRules((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const nextStatus = r.status === "Allowed" ? "Blocked" : "Allowed";
          toast.info(`IP rule ${r.ipAddress} changed to ${nextStatus}`);
          return { ...r, status: nextStatus };
        }
        return r;
      })
    );
  };

  const handleDelete = (id: string) => {
    setIpRules((prev) => prev.filter((r) => r.id !== id));
    toast.warning("IP rule removed from firewall filter");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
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
            Strict IP whitelisting for downstream SMPP binds (port 2775) and HTTP API endpoints
          </p>
        </div>

        <Button
          onClick={() => setIsAddModalOpen(true)}
          size="sm" className="self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Allowed IP / CIDR</span>
        </Button>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex items-center justify-between">
          <div className="relative w-72 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search IP, customer, description..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            {filteredRules.length} Active Rules
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">IP Address / Subnet</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Protocol Port</TableHead>
                <TableHead className="py-2.5 px-3">Node Description</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filteredRules.map((rule) => (
                <TableRow key={rule.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">
                    {rule.ipAddress}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    {rule.customerName}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                      {rule.protocol}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">
                    {rule.description}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rule.status === "Allowed"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {rule.status}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        onClick={() => handleToggleBlock(rule.id)}
                        variant="ghost" size="xs" className="text-[10px]"
                      >
                        {rule.status === "Allowed" ? "Block" : "Allow"}
                      </Button>
                      <Button
                        onClick={() => handleDelete(rule.id)}
                        variant="ghost-destructive" size="icon-xs"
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
        </div>
      </Card>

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
            <label className="block text-slate-600 font-semibold mb-1">Customer *</label>
            <Select value={formData.customerId} onValueChange={(v) => setFormData({ ...formData, customerId: v })}>
              <SelectTrigger className="w-full font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name} ({c.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="font-mono">
            <label className="block text-slate-600 font-semibold mb-1">IP Address or CIDR Subnet *</label>
            <Input
              type="text"
              placeholder="e.g. 103.45.67.89 or 103.45.67.0/24"
              value={formData.ipAddress}
              onChange={(e) => setFormData({ ...formData, ipAddress: e.target.value })}
              className="w-full"
              required
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Target Protocol</label>
            <Select value={formData.protocol} onValueChange={(v) => setFormData({ ...formData, protocol: v as any })}>
              <SelectTrigger className="w-full font-mono">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Both">Both (SMPP 2775 & HTTP 443)</SelectItem>
                <SelectItem value="SMPP (2775)">SMPP Port 2775 Only</SelectItem>
                <SelectItem value="HTTP API (443)">HTTP API Only</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">Node Description / Location</label>
            <Input
              type="text"
              placeholder="e.g. EJOIN Node Kathmandu Primary"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full"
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
              Add to Whitelist
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
