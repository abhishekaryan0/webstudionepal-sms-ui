"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal, Search } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SmppLogsPage() {
  const { smppLogs } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = smppLogs.filter(
    (l) =>
      l.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          SMPP Server Protocol Command & PDU Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Low-level binary protocol inspection: bind_transceiver, submit_sm, deliver_sm, and enquire_link PDUs
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                <TableHead className="py-2.5 px-3">System ID</TableHead>
                <TableHead className="py-2.5 px-3">Command PDU</TableHead>
                <TableHead className="py-2.5 px-3">Sequence #</TableHead>
                <TableHead className="py-2.5 px-3">Command Status</TableHead>
                <TableHead className="py-2.5 px-3">Client IP</TableHead>
                <TableHead className="py-2.5 px-3">PDU Payload Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(log.timestamp)}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">{log.systemId}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                    <span className="px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">
                      {log.command}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">{log.sequenceNumber}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-emerald-700">{log.commandStatus}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">{log.remoteIp}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{log.details}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
