"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Layers,
  ExternalLink,
  Filter,
  RefreshCw,
  Download,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import {
  trafficApi,
  customersApi,
  suppliersApi,
  TrafficMessageRecord,
  TrafficDetailRecord,
  SupplierRecord,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MessageSearchPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; companyName?: string; customerCode?: string }>>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Search parameters
  const [searchTerm, setSearchTerm] = useState("");
  const [destinationTerm, setDestinationTerm] = useState("");
  const [senderIdTerm, setSenderIdTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");
  const [supplierFilter, setSupplierFilter] = useState("ALL");

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Load Customers & Suppliers for filter dropdowns
  const loadFilterOptions = useCallback(async () => {
    try {
      const [custRes, supRes] = await Promise.allSettled([
        customersApi.list(),
        suppliersApi.list(),
      ]);
      if (custRes.status === "fulfilled" && custRes.value.success) {
        const cList = (custRes.value.data as any)?.items || custRes.value.data || [];
        setCustomers(cList);
      }
      if (supRes.status === "fulfilled" && supRes.value.success) {
        const sList = (supRes.value.data as any)?.items || (supRes.value.data as any) || [];
        setSuppliers(sList);
      }
    } catch {
      // Non-critical
    }
  }, []);

  useEffect(() => {
    loadFilterOptions();
  }, [loadFilterOptions]);

  // Execute Search Query
  const fetchResults = useCallback(async () => {
    setLoading(true);
    try {
      const res = await trafficApi.getMessages({
        page,
        limit,
        search: searchTerm.trim() || undefined,
        destination: destinationTerm.trim() || undefined,
        senderId: senderIdTerm.trim() || undefined,
        status: statusFilter !== "ALL" ? statusFilter : undefined,
        customerId: customerFilter !== "ALL" ? customerFilter : undefined,
        supplierId: supplierFilter !== "ALL" ? supplierFilter : undefined,
      });

      if (res.success && res.data) {
        setMessages(res.data.items || []);
        const meta = res.data.meta || (res.data as any).pagination;
        if (meta) {
          setTotalPages(meta.totalPages || 1);
          setTotalCount(meta.total || 0);
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to search wholesale messages");
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchTerm, destinationTerm, senderIdTerm, statusFilter, customerFilter, supplierFilter]);

  useEffect(() => {
    fetchResults();
  }, [fetchResults]);

  // Handle Search Form Submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchResults();
  };

  // Reset Filters
  const handleReset = () => {
    setSearchTerm("");
    setDestinationTerm("");
    setSenderIdTerm("");
    setStatusFilter("ALL");
    setCustomerFilter("ALL");
    setSupplierFilter("ALL");
    setPage(1);
  };

  // Export Results to CSV
  const handleExportCsv = () => {
    if (messages.length === 0) {
      toast.error("No messages to export");
      return;
    }

    const headers = [
      "Internal ID",
      "Timestamp",
      "Customer",
      "Sender ID",
      "Destination",
      "Country",
      "Operator",
      "Supplier Carrier",
      "Supplier MsgID",
      "Status",
      "Content",
      "Cost ($)",
      "Price ($)",
    ];

    const rows = messages.map((m) => [
      m.messageId || m.internalMessageId,
      m.timestamp || m.submissionTime || m.createdAt,
      `"${m.customerName || "Customer"}"`,
      `"${m.senderId || ""}"`,
      `"${m.destination || m.destinationNumber || ""}"`,
      `"${m.country || m.destinationCountry || ""}"`,
      `"${m.operator || ""}"`,
      `"${m.supplierName || m.selectedSupplier || ""}"`,
      `"${m.supplierMessageId || ""}"`,
      m.status || m.deliveryStatus || "",
      `"${(m.content || m.messageContent || "").replace(/"/g, '""')}"`,
      Number(m.cost || m.supplierCost || 0).toFixed(4),
      Number(m.price || m.customerCharge || m.sellingPrice || 0).toFixed(4),
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `webstudiosms_message_search_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Exported message search results to CSV");
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Advanced Wholesale Message Lookup
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {totalCount} Messages Found
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Search message content, sender masks, destination MSISDNs, and upstream delivery states
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={fetchResults} variant="outline" size="sm" disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </Button>

          <Button onClick={handleExportCsv} variant="outline" size="sm">
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      {/* Search Filter Controls */}
      <Card className="p-4 font-mono text-xs space-y-3">
        <form onSubmit={handleSearch} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-500 text-[11px] mb-1">Message Content / MsgID</label>
              <Input
                type="text"
                placeholder="e.g. OTP, verification code, WS-MSG-..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs font-mono h-8"
              />
            </div>
            <div>
              <label className="block text-slate-500 text-[11px] mb-1">Destination Number (MSISDN)</label>
              <Input
                type="text"
                placeholder="e.g. +9779841234567 or 9841234"
                value={destinationTerm}
                onChange={(e) => setDestinationTerm(e.target.value)}
                className="w-full text-xs font-mono h-8"
              />
            </div>
            <div>
              <label className="block text-slate-500 text-[11px] mb-1">Sender ID / Mask</label>
              <Input
                type="text"
                placeholder="e.g. NTC_OTP, ARYAN, WEBSTUDIOSMS"
                value={senderIdTerm}
                onChange={(e) => setSenderIdTerm(e.target.value)}
                className="w-full text-xs font-mono h-8"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-slate-500 text-[11px] mb-1">Customer Account</label>
              <Select
                value={customerFilter}
                onValueChange={(v) => {
                  setCustomerFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full text-xs font-sans h-8">
                  <SelectValue placeholder="All Customers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Customers</SelectItem>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.companyName || c.customerCode || c.id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-slate-500 text-[11px] mb-1">Carrier Supplier</label>
              <Select
                value={supplierFilter}
                onValueChange={(v) => {
                  setSupplierFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full text-xs font-sans h-8">
                  <SelectValue placeholder="All Suppliers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Suppliers</SelectItem>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.protocol})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-slate-500 text-[11px] mb-1">Delivery State</label>
              <Select
                value={statusFilter}
                onValueChange={(v) => {
                  setStatusFilter(v);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full text-xs font-mono h-8">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                  <SelectItem value="ACCEPTED">ACCEPTED</SelectItem>
                  <SelectItem value="SUBMITTED">SUBMITTED</SelectItem>
                  <SelectItem value="FAILED">FAILED</SelectItem>
                  <SelectItem value="QUEUED">QUEUED</SelectItem>
                  <SelectItem value="REJECTED">REJECTED</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-end gap-2">
              <Button type="submit" size="sm" className="flex-1 h-8 text-xs">
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </Button>
              <Button
                type="button"
                onClick={handleReset}
                variant="outline"
                size="sm"
                className="h-8 text-xs text-slate-500"
                title="Reset Filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Results Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mx-auto" />
            <p>Searching wholesale message logs, please wait...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
            <Search className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-700">No Messages Found</p>
            <p className="text-[11px] text-slate-400">
              No messages match your search criteria. Try broadening your content query or clearing filters.
            </p>
            {(searchTerm || destinationTerm || senderIdTerm || statusFilter !== "ALL" || customerFilter !== "ALL" || supplierFilter !== "ALL") && (
              <Button onClick={handleReset} variant="outline" size="sm" className="mt-2 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear All Filters</span>
              </Button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Internal ID & Time</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                  <TableHead className="py-2.5 px-3">Sender ID</TableHead>
                  <TableHead className="py-2.5 px-3">Destination MSISDN</TableHead>
                  <TableHead className="py-2.5 px-3">Destination Info</TableHead>
                  <TableHead className="py-2.5 px-3">Message Content Preview</TableHead>
                  <TableHead className="py-2.5 px-3">Upstream Carrier & MsgID</TableHead>
                  <TableHead className="py-2.5 px-3">Commercials</TableHead>
                  <TableHead className="py-2.5 px-3">Status</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {messages.map((m) => {
                  const id = m.messageId || m.internalMessageId;
                  const time = m.timestamp || m.submissionTime || m.createdAt;
                  const dest = m.destination || m.destinationNumber;
                  const country = m.country || m.destinationCountry;
                  const operator = m.operator;
                  const content = m.content || m.messageContent || "";
                  const supName = m.supplierName || m.selectedSupplier || "EJOIN EIMS Gateway";
                  const supMsgId = m.supplierMessageId || "-";
                  const status = m.status || m.deliveryStatus || "SUBMITTED";
                  const cost = Number(m.cost || m.supplierCost || 0);
                  const price = Number(m.price || m.customerCharge || m.sellingPrice || 0);

                  return (
                    <TableRow key={m.id || id} className="hover:bg-slate-50 transition-colors">
                      <TableCell className="py-2.5 px-3">
                        <span className="font-bold text-blue-600 block">{id}</span>
                        <span className="text-[10px] text-slate-400">{time ? time.slice(11, 19) : ""}</span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                        {m.customerName || "Customer"}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                        {m.senderId}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                        {dest}
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="font-semibold text-slate-900 block">{country}</span>
                        <span className="text-[10px] text-slate-400">{operator}</span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans text-slate-600 max-w-[200px] truncate" title={content}>
                        {content}
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="text-slate-800 font-sans font-medium block">{supName}</span>
                        <span className="text-blue-700 font-bold">{supMsgId}</span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-[10px]">
                        <span className="text-slate-500">Sell: ${price.toFixed(4)}</span>
                        <span className="block text-emerald-700 font-bold">Cost: ${cost.toFixed(4)}</span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <StatusBadge status={status} />
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-right font-sans">
                        <Button
                          onClick={async () => {
                            try {
                              const res = await trafficApi.getMessageDetails(m.id || id);
                              if (res.success && res.data) {
                                setSelectedMessage(res.data);
                              } else {
                                setSelectedMessage(m);
                              }
                            } catch {
                              setSelectedMessage(m);
                            }
                          }}
                          variant="ghost"
                          size="sm"
                          className="h-7 text-xs text-blue-600 hover:text-blue-800 font-medium"
                        >
                          Inspect
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between font-mono text-xs text-slate-600">
          <div>
            Showing <strong className="text-slate-900">{messages.length}</strong> of{" "}
            <strong className="text-slate-900">{totalCount}</strong> messages
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              variant="outline"
              size="icon"
              className="h-7 w-7"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>

            <span className="text-slate-700">
              Page <strong className="text-slate-900">{page}</strong> of {totalPages}
            </span>

            <Button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages || loading}
              variant="outline"
              size="icon"
              className="h-7 w-7"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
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
