"use client";

import React, { useState, Suspense } from "react";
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
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

function MessageMappingContent() {
  const searchParams = useSearchParams();
  const queryParam = searchParams.get("q") || "";

  const { messages } = useAppData();
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  const filteredMappings = messages.filter((m) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      m.internalMessageId.toLowerCase().includes(term) ||
      m.supplierMessageId.toLowerCase().includes(term) ||
      m.customerMessageRef.toLowerCase().includes(term) ||
      m.destinationNumber.includes(term) ||
      m.customerName.toLowerCase().includes(term)
    );
  });

  const handleCopy = (id: string, label: string) => {
    navigator.clipboard.writeText(id);
    toast.success(`Copied ${label}: ${id}`);
  };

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
            Resolve downstream Client Message IDs (CLI-xxx) &rarr; Sales Boostify Internal ID (SB-xxxx) &rarr; Upstream Nepal Supplier ID (NP-xxxx)
          </p>
        </div>
      </div>

      {/* ID Mapping Concept Banner */}
      <div className="bg-slate-900 text-slate-200 rounded-lg p-4 font-mono text-xs border border-slate-800 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <span className="font-bold text-white text-sm">3-Way ID Correlation Topology</span>
          <span className="text-blue-400 font-bold">100% Deterministic Lookup</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-slate-950 p-3 rounded border border-slate-800">
            <span className="text-slate-400 text-[10px] block uppercase">1. Customer Ingress Reference</span>
            <code className="text-amber-400 font-bold block text-sm mt-0.5">CLI-EJOIN-99412</code>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Provided by customer EJOIN EIMS Gateway</span>
          </div>

          <div className="bg-slate-950 p-3 rounded border border-blue-900/60">
            <span className="text-blue-400 text-[10px] block uppercase font-bold">2. Sales Boostify Internal ID</span>
            <code className="text-white font-bold block text-sm mt-0.5">SB-100001</code>
            <span className="text-[10px] text-slate-400 mt-0.5 block">Unique 64-bit switching transaction ID</span>
          </div>

          <div className="bg-slate-950 p-3 rounded border border-slate-800">
            <span className="text-slate-400 text-[10px] block uppercase">3. Nepal Upstream Provider ID</span>
            <code className="text-emerald-400 font-bold block text-sm mt-0.5">NP-987654</code>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Assigned by Nepal HTTP API upstream</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="p-3.5 flex items-center justify-between">
        <div className="relative w-full max-w-md font-mono">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search either Internal ID (SB-...) or Supplier ID (NP-...)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 font-mono"
          />
        </div>
        <span className="text-xs font-mono text-slate-400 hidden sm:inline">
          {filteredMappings.length} Matches Found
        </span>
      </Card>

      {/* Mapping Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Internal Message ID (SB)</TableHead>
                <TableHead className="py-2.5 px-3">Customer Client</TableHead>
                <TableHead className="py-2.5 px-3">Customer Message Ref</TableHead>
                <TableHead className="py-2.5 px-3">Upstream Supplier</TableHead>
                <TableHead className="py-2.5 px-3">Supplier Message ID (NP)</TableHead>
                <TableHead className="py-2.5 px-3">Submission Status</TableHead>
                <TableHead className="py-2.5 px-3">Delivery DLR Status</TableHead>
                <TableHead className="py-2.5 px-3">Created Timestamp</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Full Trace</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filteredMappings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-8 text-center text-slate-400">
                    No message ID mapping found for &quot;{searchTerm}&quot;.
                  </TableCell>
                </TableRow>
              ) : (
                filteredMappings.map((m) => (
                  <TableRow key={m.internalMessageId} className="hover:bg-blue-50/30 transition">
                    <TableCell className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-blue-600 text-xs">{m.internalMessageId}</span>
                        <Button
                          onClick={() => handleCopy(m.internalMessageId, "Internal ID")}
                          variant="ghost"
                          size="icon-xs"
                          className="h-5 w-5 text-slate-400"
                          title="Copy Internal ID"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                      {m.customerName}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <span>{m.customerMessageRef}</span>
                        <Button
                          onClick={() => handleCopy(m.customerMessageRef, "Client Ref")}
                          variant="ghost"
                          size="icon-xs"
                          className="h-5 w-5 text-slate-400"
                          title="Copy Client Ref"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-800">{m.supplierName}</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <strong className="text-blue-700 font-bold text-xs">{m.supplierMessageId}</strong>
                        <Button
                          onClick={() => handleCopy(m.supplierMessageId, "Supplier ID")}
                          variant="ghost"
                          size="icon-xs"
                          className="h-5 w-5 text-slate-400"
                          title="Copy Supplier ID"
                        >
                          <Copy className="w-3 h-3" />
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                        {m.submissionStatus}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={m.deliveryStatus} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-500">
                      {formatDateTime(m.submissionTime)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-sans">
                      <Button
                        onClick={() => setSelectedMessage(m)}
                        variant="soft" size="xs"
                      >
                        Inspect Flow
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

export default function MessageMappingPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400 font-mono text-xs">Loading correlation engine...</div>}>
      <MessageMappingContent />
    </Suspense>
  );
}
