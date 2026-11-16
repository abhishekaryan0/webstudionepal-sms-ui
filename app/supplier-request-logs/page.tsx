"use client";

import React from "react";
import Link from "next/link";
import { Globe, Search } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SupplierRequestLogsPage() {
  const { supplierRequestLogs } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream Carrier Request & Dispatch Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Auditing HTTP and SMPP dispatches sent from Sales Boostify to upstream SMS providers
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Supplier Carrier</TableHead>
                <TableHead className="py-2.5 px-3">Method & Target Endpoint</TableHead>
                <TableHead className="py-2.5 px-3">Status Code</TableHead>
                <TableHead className="py-2.5 px-3">Latency</TableHead>
                <TableHead className="py-2.5 px-3">Result</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {supplierRequestLogs.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(log.timestamp)}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/suppliers/${log.supplierId}`} className="text-blue-600 hover:underline">
                      {log.supplierName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                    {log.method} {log.endpoint}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold">{log.statusCode}</TableCell>
                  <TableCell className="py-2.5 px-3">{log.latencyMs} ms</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={log.status} />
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
