"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Radio,
  Search,
  Filter,
  AlertTriangle,
  CheckCircle2,
  PowerOff,
  History,
  ShieldAlert,
  Terminal,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SessionsPage() {
  const { smppSessions, disconnectSmppSession, updateCustomer, customers } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredSessions = smppSessions.filter((s) => {
    const matchesSearch =
      s.sessionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.remoteIp.includes(searchTerm);
    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDisconnect = (sessionId: string, customerName: string) => {
    disconnectSmppSession(sessionId);
    toast.warning(`Session ${sessionId} disconnected`, {
      description: `Sent UNBIND_RESP and closed TCP socket on port 2775 for ${customerName}`,
    });
  };

  const handleSuspend = (customerId: string, customerName: string) => {
    updateCustomer(customerId, { status: "Suspended" });
    toast.error(`Suspended account ${customerName}`, {
      description: "All binds dropped and message submission barred.",
    });
  };

  const boundCount = smppSessions.filter((s) => s.status === "Bound").length;
  const totalSessionTps = smppSessions.reduce(
    (acc, s) => acc + (s.status === "Bound" ? s.currentTps : 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Real-Time SMPP Session Monitor
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              {boundCount} Active TCP Binds
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Live carrier sockets connected to Sales Boostify SMPP Server daemon on port 2775
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="bg-slate-900 text-white px-3 py-1.5 rounded-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 status-pulse-green"></span>
            <span>TOTAL SMPP TPS:</span>
            <strong className="text-blue-400">{totalSessionTps} msg/s</strong>
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <Card className="p-3 flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full md:w-80 font-mono">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search by Session ID, System ID, IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3"
          />
        </div>

        <div className="flex items-center gap-2 font-mono">
          <span className="text-slate-500 text-[11px]">Bind Status:</span>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v)}>
            <SelectTrigger className="h-7 w-auto min-w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All States</SelectItem>
              <SelectItem value="Bound">Bound (Online)</SelectItem>
              <SelectItem value="Idle">Idle</SelectItem>
              <SelectItem value="Disconnected">Disconnected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Sessions Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Session ID</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer Platform</TableHead>
                <TableHead className="py-2.5 px-3">System ID</TableHead>
                <TableHead className="py-2.5 px-3">Remote Client IP:Port</TableHead>
                <TableHead className="py-2.5 px-3">Bind Type</TableHead>
                <TableHead className="py-2.5 px-3">Connected Time</TableHead>
                <TableHead className="py-2.5 px-3">Last Packet</TableHead>
                <TableHead className="py-2.5 px-3">Msgs Ingress</TableHead>
                <TableHead className="py-2.5 px-3">Live TPS</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Operator Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filteredSessions.map((sess) => (
                <TableRow key={sess.id} className="hover:bg-slate-50/80 transition">
                  <TableCell className="py-2.5 px-3">
                    <span className="font-bold text-blue-600 block">{sess.sessionId}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-sans">
                    <Link
                      href={`/customers/${sess.customerId}`}
                      className="font-semibold text-slate-800 hover:text-blue-600"
                    >
                      {sess.customerName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-semibold text-slate-900">
                    {sess.systemId}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">
                    {sess.remoteIp}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                      {sess.bindType}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">
                    {sess.connectedAt.slice(11, 19)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">
                    {sess.lastActivity.slice(11, 19)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700 font-semibold">
                    {formatNumber(sess.messagesSubmitted)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">
                    {sess.currentTps > 0 ? (
                      <span className="text-emerald-600">{sess.currentTps} TPS</span>
                    ) : (
                      <span className="text-slate-400">0 TPS</span>
                    )}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={sess.status} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-sans">
                    <div className="flex items-center justify-end gap-1.5">
                      {sess.status === "Bound" ? (
                        <Button
                          onClick={() => handleDisconnect(sess.sessionId, sess.customerName)}
                          variant="soft-destructive" size="xs" className="text-[10px]"
                          title="Send unbind and close TCP session"
                        >
                          Disconnect
                        </Button>
                      ) : (
                        <span className="text-slate-400 text-[10px] font-mono">Terminated</span>
                      )}
                      <Button asChild variant="ghost" size="icon-xs">
                        <Link href={`/customers/${sess.customerId}`} title="View Customer Details">
                          <History className="w-3.5 h-3.5" />
                        </Link>
                      </Button>
                    </div>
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
