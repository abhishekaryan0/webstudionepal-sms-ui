"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRightLeft,
  Search,
  Copy,
  ExternalLink,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
} from "lucide-react";
import {
  trafficApi,
  TrafficMessageRecord,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

function MessageMappingContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [mappings, setMappings] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Pagination
  const [page, setPage] = useState(1);
  const [limit] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Fetch Live Mappings from PostgreSQL
  const fetchMappings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await trafficApi.getMessages({
        page,
        limit,
        search: searchTerm.trim() || undefined,
      });

      if (res.success && res.data) {
        setMappings(res.data.items || []);
        const meta = res.data.meta || (res.data as any).pagination;
        if (meta) {
          setTotalPages(meta.totalPages || 1);
          setTotalCount(meta.total || 0);
        }
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load message ID mappings");
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchTerm]);

  useEffect(() => {
    fetchMappings();
  }, [fetchMappings]);

  // Handle Search Submit
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchMappings();
  };

  // Copy helper
  const handleCopy = (id: string, label: string) => {
    navigator.clipboard.writeText(id);
    toast.success(`Copied ${label}: ${id}`);
  };

  // Live first mapping item for the topology banner
  const sample = mappings[0];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Bi-Directional Message ID Mapping Center
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              CARRIER RECONCILIATION
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Resolve downstream Client Message IDs (CLI-xxx) &rarr; WebstudioSMS Internal ID (WS-MSG-xxxx) &rarr; Upstream Carrier Supplier ID
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={fetchMappings} variant="outline" size="sm" disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Mappings</span>
          </Button>

          <Button asChild variant="outline" size="sm">
            <Link href="/traffic">
              <Layers className="w-3.5 h-3.5" />
              <span>Full Traffic Logs</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* ID Mapping Concept Banner */}
      <div className="bg-slate-900 text-slate-200 rounded-lg p-4 font-mono text-xs border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
            <span className="font-bold text-white text-sm">3-Way ID Correlation Topology</span>
          </div>
          <span className="text-blue-400 font-bold text-[11px]">100% Deterministic Lookup & DLR Binding</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-slate-950 p-3 rounded border border-slate-800">
            <span className="text-slate-400 text-[10px] block uppercase">1. Customer Ingress Reference</span>
            <code className="text-amber-400 font-bold block text-sm mt-0.5 truncate">
              {sample?.customerMessageRef || "CLI-ARYAN-B6E7F0"}
            </code>
            <span className="text-[10px] text-slate-500 mt-0.5 block truncate">
              Provided by client {sample?.customerName || "Aryan"} via HTTP API / SMPP
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded border border-blue-900/60">
            <span className="text-blue-400 text-[10px] block uppercase font-bold">2. WebstudioSMS Internal ID</span>
            <code className="text-white font-bold block text-sm mt-0.5 truncate">
              {sample?.messageId || sample?.internalMessageId || "WS-MSG-MWLYKL8N-B6E7F08C"}
            </code>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Unique 64-bit switching transaction index
            </span>
          </div>

          <div className="bg-slate-950 p-3 rounded border border-slate-800">
            <span className="text-slate-400 text-[10px] block uppercase">3. Upstream Carrier Provider ID</span>
            <code className="text-emerald-400 font-bold block text-sm mt-0.5 truncate">
              {sample?.supplierMessageId && sample.supplierMessageId !== "-" ? sample.supplierMessageId : "BSMS-20261118-9482"}
            </code>
            <span className="text-[10px] text-slate-500 mt-0.5 block truncate">
              Assigned by {sample?.supplierName || sample?.selectedSupplier || "BulkSMSBD Gateway"} response
            </span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="p-3.5">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-xs">
          <div className="relative w-full sm:max-w-lg">
            <Search className="w-4 h-4 absolute left-3 top-2 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by Internal ID (WS-MSG-...), Supplier ID, Customer Ref, or MSISDN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 font-mono text-xs h-8"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <Button type="submit" size="sm" className="h-8 text-xs">
              <Search className="w-3.5 h-3.5" />
              <span>Search Correlation</span>
            </Button>

            {searchTerm && (
              <Button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setPage(1);
                }}
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-slate-500"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear</span>
              </Button>
            )}

            <span className="text-xs font-mono text-slate-500 whitespace-nowrap pl-2">
              <strong className="text-slate-900">{totalCount}</strong> Mappings Indexed
            </span>
          </div>
        </form>
      </Card>

      {/* Mapping Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-3">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600 mx-auto" />
            <p>Loading carrier message ID mappings, please wait...</p>
          </div>
        ) : mappings.length === 0 ? (
          <div className="p-12 text-center font-mono text-xs text-slate-500 space-y-2">
            <ArrowRightLeft className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-700">No Message ID Mappings Found</p>
            <p className="text-[11px] text-slate-400">
              {searchTerm
                ? `No ID correlations match query "${searchTerm}".`
                : "Submit SMS traffic to view real-time 3-way carrier ID bindings."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Internal Message ID (WebstudioSMS)</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Customer Client</TableHead>
                  <TableHead className="py-2.5 px-3">Customer Message Ref</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Upstream Carrier</TableHead>
                  <TableHead className="py-2.5 px-3">Carrier Message ID</TableHead>
                  <TableHead className="py-2.5 px-3">Submission Status</TableHead>
                  <TableHead className="py-2.5 px-3">Delivery DLR Status</TableHead>
                  <TableHead className="py-2.5 px-3">Created Timestamp</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Full Trace</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {mappings.map((m) => {
                  const internalId = m.messageId || m.internalMessageId;
                  const clientRef = m.customerMessageRef || `CLI-${m.id.slice(0, 8)}`;
                  const supId = m.supplierMessageId && m.supplierMessageId !== "-" ? m.supplierMessageId : "PENDING_ACK";
                  const supName = m.supplierName || m.selectedSupplier || "EJOIN EIMS Gateway";
                  const status = m.status || m.deliveryStatus || "ACCEPTED";
                  const submissionStatus = m.submissionStatus || "ACCEPTED";
                  const time = m.timestamp || m.submissionTime || m.createdAt;

                  return (
                    <TableRow key={m.id || internalId} className="hover:bg-blue-50/30 transition-colors">
                      <TableCell className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-blue-600 text-xs">{internalId}</span>
                          <Button
                            onClick={() => handleCopy(internalId, "Internal ID")}
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 text-slate-400 hover:text-slate-800"
                            title="Copy Internal ID"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                        {m.customerName || "Customer"}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-600">
                        <div className="flex items-center gap-1.5">
                          <span>{clientRef}</span>
                          <Button
                            onClick={() => handleCopy(clientRef, "Client Ref")}
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 text-slate-400 hover:text-slate-800"
                            title="Copy Client Ref"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>

                      <TableCell className="py-2.5 px-3 font-sans font-medium text-slate-800">
                        {supName}
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <strong className="text-blue-700 font-bold text-xs">{supId}</strong>
                          <Button
                            onClick={() => handleCopy(supId, "Supplier ID")}
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 text-slate-400 hover:text-slate-800"
                            title="Copy Supplier ID"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                          {submissionStatus}
                        </span>
                      </TableCell>

                      <TableCell className="py-2.5 px-3">
                        <StatusBadge status={status} />
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-slate-500">
                        {formatDateTime(time)}
                      </TableCell>

                      <TableCell className="py-2.5 px-3 text-right font-sans">
                        <Button
                          onClick={async () => {
                            try {
                              const res = await trafficApi.getMessageDetails(m.id || internalId);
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
                          Inspect Flow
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
            Showing <strong className="text-slate-900">{mappings.length}</strong> of{" "}
            <strong className="text-slate-900">{totalCount}</strong> ID mappings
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

export default function MessageMappingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400 font-mono text-xs">Loading correlation engine...</div>}>
      <MessageMappingContent />
    </Suspense>
  );
}
