"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Layers,
  Search,
  Filter,
  Download,
  RotateCw,
  ExternalLink,
  Calendar,
  ChevronDown,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TrafficPage() {
  const { messages, customers, suppliers } = useAppData();
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [supplierFilter, setSupplierFilter] = useState("ALL");
  const [connectionFilter, setConnectionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredMessages = messages.filter((m) => {
    const matchesSearch =
      m.internalMessageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.supplierMessageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.destinationNumber.includes(searchTerm) ||
      m.senderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.customerMessageRef.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCust = customerFilter === "ALL" || m.customerId === customerFilter;
    const matchesSup = supplierFilter === "ALL" || m.supplierId === supplierFilter;
    const matchesConn = connectionFilter === "ALL" || m.connectionType === connectionFilter;
    const matchesStatus = statusFilter === "ALL" || m.deliveryStatus === statusFilter;
    return matchesSearch && matchesCust && matchesSup && matchesConn && matchesStatus;
  });

  const exportCsv = () => {
    toast.success("Exported current traffic search results to CSV format");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SMS Traffic Management & Switching Logs
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {filteredMessages.length} Messages Listed
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Deep packet inspection, message lifecycle auditing, supplier response times, and billing records
          </p>
        </div>

        <Button
          onClick={exportCsv}
          variant="outline" size="sm" className="self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CDR CSV</span>
        </Button>
      </div>

      {/* Advanced Filter Bar */}
      <Card className="p-3.5 space-y-3 text-xs font-mono">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          <div className="md:col-span-2 relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search MsgID (RT-xxx / NP-xxx), MSISDN, Sender..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3"
            />
          </div>

          <div>
            <Select value={customerFilter} onValueChange={(v) => setCustomerFilter(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Customers</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Select value={supplierFilter} onValueChange={(v) => setSupplierFilter(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Upstream Suppliers</SelectItem>
                {suppliers.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Delivery Statuses</SelectItem>
                <SelectItem value="DELIVRD">DELIVRD (Delivered)</SelectItem>
                <SelectItem value="PENDING">PENDING (In Transit)</SelectItem>
                <SelectItem value="UNDELIV">UNDELIV (Undelivered)</SelectItem>
                <SelectItem value="EXPIRED">EXPIRED (Timeout)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Traffic Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Internal Msg ID</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Connection</TableHead>
                <TableHead className="py-2.5 px-3">Sender ID</TableHead>
                <TableHead className="py-2.5 px-3">Destination</TableHead>
                <TableHead className="py-2.5 px-3">Upstream Supplier & MsgID</TableHead>
                <TableHead className="py-2.5 px-3">Route</TableHead>
                <TableHead className="py-2.5 px-3">Seg</TableHead>
                <TableHead className="py-2.5 px-3">Cost / Charge</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filteredMessages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="py-8 text-center text-slate-400">
                    No traffic records matched your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredMessages.map((m) => (
                  <TableRow key={m.internalMessageId} className="hover:bg-slate-50/80 transition">
                    <TableCell className="py-2.5 px-3">
                      <span className="font-bold text-blue-600 block">{m.internalMessageId}</span>
                      <span className="text-[10px] text-slate-400">{m.submissionTime.slice(11, 19)}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans">
                      <Link
                        href={`/customers/${m.customerId}`}
                        className="font-semibold text-slate-800 hover:text-blue-600 block"
                      >
                        {m.customerName}
                      </Link>
                      <span className="text-[10px] text-slate-400 font-mono">{m.sourceIp}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                        {m.connectionType}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-800">{m.senderId}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900">{m.destinationNumber}</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="text-slate-800 block">{m.supplierName}</span>
                      <span className="text-blue-700 font-bold text-[10px]">{m.supplierMessageId}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600 max-w-[130px] truncate" title={m.routeName}>
                      {m.routeName}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">{m.segments}</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="text-slate-900 font-bold">${m.sellingPrice.toFixed(4)}</span>
                      <span className="text-[10px] text-slate-400 block">${m.cost.toFixed(4)} cost</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={m.deliveryStatus} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-sans">
                      <Button
                        onClick={() => setSelectedMessage(m)}
                        variant="ghost-primary" size="xs"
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
      </Card>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
