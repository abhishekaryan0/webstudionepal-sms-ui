"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  RefreshCw,
  Search,
  ExternalLink,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import {
  customersApi,
  type GatewayMessageRecord,
  ApiClientError,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { toast } from "sonner";

export default function FailedMessagesPage() {
  const [failedMessages, setFailedMessages] = useState<GatewayMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<any | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    totalPages: 1,
  });

  const fetchFailedMessages = useCallback(async () => {
    try {
      setLoading(true);
      const res = await customersApi.listAllMessages({
        category: "failed",
        page: pagination.page,
        limit: pagination.limit,
        search: searchTerm.trim() || undefined,
      });

      if (res.data) {
        setFailedMessages(res.data.items || []);
        if (res.data.pagination) {
          setPagination(res.data.pagination);
        }
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load failed messages";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, [pagination.page, pagination.limit, searchTerm]);

  useEffect(() => {
    fetchFailedMessages();
  }, [fetchFailedMessages]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchFailedMessages();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Failed & Undelivered Message Console
            </h1>
            <span className="text-[10px] font-mono font-bold bg-rose-100 text-rose-800 px-2 py-0.5 rounded uppercase">
              ERROR AUDIT
            </span>
            <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
              {pagination.total} {pagination.total === 1 ? "Record" : "Records"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Audit rejected submissions, unallocated MSISDNs, carrier error codes, and expired deliveries
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className="h-8 text-xs font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-mono">
            <Link href="/pending-messages">
              Pending Messages
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Table Card */}
      <Card className="overflow-hidden">
        {/* Search Bar */}
        <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="relative w-80 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by MsgID, MSISDN, customer, error..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono text-xs bg-white"
            />
          </div>
          <span className="text-xs font-mono text-slate-400">
            {failedMessages.length} Failed Records
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-500 font-sans">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-rose-600" />
            Loading message audit logs, please wait...
          </div>
        ) : failedMessages.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-sans space-y-3">
            <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-500 stroke-[1.5]" />
            <div className="text-sm font-semibold text-slate-700">No failed messages recorded</div>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              All messages submitted to the gateway are either successfully delivered or in-flight buffer. Any upstream rejections will appear here for inspection.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Internal Msg ID</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                  <TableHead className="py-2.5 px-3">Destination MSISDN</TableHead>
                  <TableHead className="py-2.5 px-3">Supplier Name & ID</TableHead>
                  <TableHead className="py-2.5 px-3">Carrier Error Code</TableHead>
                  <TableHead className="py-2.5 px-3">Status</TableHead>
                  <TableHead className="py-2.5 px-3">Submission Time</TableHead>
                  <TableHead className="py-2.5 px-3 text-right font-sans">Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {failedMessages.map((m) => (
                  <TableRow key={m.id} className="hover:bg-rose-50/40 transition-colors">
                    <TableCell className="py-2.5 px-3 font-bold text-rose-600 font-mono">
                      {m.internalMessageId}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                      <Link href={`/customers/${m.customerId}`} className="hover:underline">
                        {m.customerName}
                      </Link>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900 font-mono">
                      {m.destinationNumber}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="text-slate-800 block">{m.supplierName}</span>
                      <span className="text-blue-700 font-bold font-mono">{m.supplierMessageId}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-rose-700 font-bold font-mono">
                      {m.supplierResponseCode}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={m.deliveryStatus} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {formatDateTime(m.submissionTime)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-sans">
                      <Button
                        onClick={() => setSelectedMessage(m)}
                        variant="ghost"
                        size="xs"
                        className="h-7 text-xs font-mono text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                      >
                        Inspect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
