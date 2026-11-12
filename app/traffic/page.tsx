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

        <button
          onClick={exportCsv}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50 transition shadow-xs self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CDR CSV</span>
        </button>
      </div>

      {/* Advanced Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-xs space-y-3 text-xs font-mono">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5">
          <div className="md:col-span-2 relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search MsgID (SB-xxx / NP-xxx), MSISDN, Sender..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-md focus:ring-1 focus:ring-blue-500 text-xs"
            />
          </div>

          <div>
            <select
              value={customerFilter}
              onChange={(e) => setCustomerFilter(e.target.value)}
              className="w-full py-1.5 px-2 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">All Customers</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={supplierFilter}
              onChange={(e) => setSupplierFilter(e.target.value)}
              className="w-full py-1.5 px-2 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">All Upstream Suppliers</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full py-1.5 px-2 border border-slate-200 rounded-md text-xs focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">All Delivery Statuses</option>
              <option value="DELIVRD">DELIVRD (Delivered)</option>
              <option value="PENDING">PENDING (In Transit)</option>
              <option value="UNDELIV">UNDELIV (Undelivered)</option>
              <option value="EXPIRED">EXPIRED (Timeout)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Traffic Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Internal Msg ID</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Connection</th>
                <th className="py-2.5 px-3">Sender ID</th>
                <th className="py-2.5 px-3">Destination</th>
                <th className="py-2.5 px-3">Upstream Supplier & MsgID</th>
                <th className="py-2.5 px-3">Route</th>
                <th className="py-2.5 px-3">Seg</th>
                <th className="py-2.5 px-3">Cost / Charge</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMessages.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-slate-400">
                    No traffic records matched your filters.
                  </td>
                </tr>
              ) : (
                filteredMessages.map((m) => (
                  <tr key={m.internalMessageId} className="hover:bg-slate-50/80 transition">
                    <td className="py-2.5 px-3">
                      <span className="font-bold text-blue-600 block">{m.internalMessageId}</span>
                      <span className="text-[10px] text-slate-400">{m.submissionTime.slice(11, 19)}</span>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <Link
                        href={`/customers/${m.customerId}`}
                        className="font-semibold text-slate-800 hover:text-blue-600 block"
                      >
                        {m.customerName}
                      </Link>
                      <span className="text-[10px] text-slate-400 font-mono">{m.sourceIp}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                        {m.connectionType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-800">{m.senderId}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{m.destinationNumber}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-slate-800 block">{m.supplierName}</span>
                      <span className="text-blue-700 font-bold text-[10px]">{m.supplierMessageId}</span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 max-w-[130px] truncate" title={m.routeName}>
                      {m.routeName}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700">{m.segments}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-slate-900 font-bold">${m.sellingPrice.toFixed(4)}</span>
                      <span className="text-[10px] text-slate-400 block">${m.cost.toFixed(4)} cost</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={m.deliveryStatus} />
                    </td>
                    <td className="py-2.5 px-3 text-right font-sans">
                      <button
                        onClick={() => setSelectedMessage(m)}
                        className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
