"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  RotateCw,
  ExternalLink,
  Layers,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber, formatDateTime } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DlrPage() {
  const { dlrRecords } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredDlr = dlrRecords.filter((d) => {
    const matchesSearch =
      d.internalMessageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.supplierMessageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.destination.includes(searchTerm) ||
      d.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || d.normalizedStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    totalSubmitted: 2339780,
    delivered: 2314719,
    failed: 23381,
    pending: 1240,
    expired: 440,
    unknown: 0,
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Delivery Report (DLR) Management Center
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              CARRIER DLR ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Normalized DLR processing: Upstream supplier response mapping and customer notification return (SMPP deliver_sm & HTTP webhook)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/dlr-callbacks">
              Callback Queues
            </Link>
          </Button>
        </div>
      </div>

      {/* DLR KPI Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="Total Submitted"
          value={formatNumber(stats.totalSubmitted)}
          subtitle="Processed in Period"
          icon={Layers}
          highlightColor="blue"
        />
        <StatCard
          title="DELIVRD (Delivered)"
          value={formatNumber(stats.delivered)}
          subtitle="98.9% Success Rate"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="UNDELIV (Failed)"
          value={formatNumber(stats.failed)}
          subtitle="Invalid MSISDN / Barred"
          icon={AlertTriangle}
          highlightColor="rose"
        />
        <StatCard
          title="PENDING (Buffered)"
          value={formatNumber(stats.pending)}
          subtitle="Awaiting Upstream DLR"
          icon={Clock}
          highlightColor="amber"
        />
        <StatCard
          title="EXPIRED (Timeout)"
          value={formatNumber(stats.expired)}
          subtitle="Validity Period Elapsed"
          icon={Clock}
          highlightColor="purple"
        />
        <StatCard
          title="UNKNOWN Status"
          value={stats.unknown}
          subtitle="Zero unmapped DLRs"
          icon={FileText}
          highlightColor="blue"
        />
      </div>

      {/* Search and Table */}
      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by MsgID (RT-xxx / NP-xxx), MSISDN..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono"
            />
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-slate-500 text-[11px]">Normalized Status:</span>
            <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
              <SelectTrigger className="h-7 w-auto min-w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="DELIVRD">DELIVRD</SelectItem>
                <SelectItem value="UNDELIV">UNDELIV</SelectItem>
                <SelectItem value="PENDING">PENDING</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Internal Message ID</TableHead>
                <TableHead className="py-2.5 px-3">Supplier Msg ID</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Upstream Supplier</TableHead>
                <TableHead className="py-2.5 px-3">Destination</TableHead>
                <TableHead className="py-2.5 px-3">Supplier Raw DLR</TableHead>
                <TableHead className="py-2.5 px-3">Normalized DLR</TableHead>
                <TableHead className="py-2.5 px-3">Customer Notification</TableHead>
                <TableHead className="py-2.5 px-3">DLR Received Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filteredDlr.map((d) => (
                <TableRow key={d.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">
                    <Link href={`/message-mapping?q=${d.internalMessageId}`} className="hover:underline">
                      {d.internalMessageId}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-800">{d.supplierMessageId}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{d.customerName}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{d.supplierName}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{d.destination}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600 font-semibold">{d.supplierStatus}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={d.normalizedStatus} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="text-emerald-700 font-bold block">{d.customerNotificationStatus}</span>
                    <span className="text-[10px] text-slate-400 block">{d.customerNotificationType}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">
                    {formatDateTime(d.dlrReceivedTime)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
