"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal, Search, ExternalLink } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function ApiLogsPage() {
  const { apiLogs } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const filtered = apiLogs.filter(
    (l) =>
      l.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.endpoint.includes(searchTerm) ||
      l.ip.includes(searchTerm)
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          HTTP REST Ingress API Request Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Real-time auditing of incoming customer HTTP POST /v1/sms/send calls, latency, payloads, and status codes
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Method & Endpoint</TableHead>
                <TableHead className="py-2.5 px-3">Status Code</TableHead>
                <TableHead className="py-2.5 px-3">Latency</TableHead>
                <TableHead className="py-2.5 px-3">Client Source IP</TableHead>
                <TableHead className="py-2.5 px-3">Payload Sample</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(log.timestamp)}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{log.customerName}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">{log.method} {log.endpoint}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span
                      className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                        log.statusCode === 200
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {log.statusCode}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{log.latencyMs} ms</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">{log.ip}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500 truncate max-w-[250px]" title={log.requestPayload}>
                    {log.requestPayload}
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
