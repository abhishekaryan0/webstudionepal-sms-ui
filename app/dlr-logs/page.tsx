"use client";

import React from "react";
import Link from "next/link";
import { History, Search, FileText } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function DlrLogsPage() {
  const { dlrRecords } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream DLR Ingress & Callback Dispatch Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Detailed raw delivery receipts received from Nepal and international SMS providers
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Received Time</TableHead>
                <TableHead className="py-2.5 px-3">Internal Msg ID</TableHead>
                <TableHead className="py-2.5 px-3">Supplier Msg ID</TableHead>
                <TableHead className="py-2.5 px-3">Destination</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Supplier String</TableHead>
                <TableHead className="py-2.5 px-3">Normalized Result</TableHead>
                <TableHead className="py-2.5 px-3">Customer Callback Method</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {dlrRecords.map((d) => (
                <TableRow key={d.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(d.dlrReceivedTime)}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">{d.internalMessageId}</TableCell>
                  <TableCell className="py-2.5 px-3 font-semibold text-slate-800">{d.supplierMessageId}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{d.destination}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{d.customerName}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">{d.supplierStatus}</TableCell>
                  <TableCell className="py-2.5 px-3"><StatusBadge status={d.normalizedStatus} /></TableCell>
                  <TableCell className="py-2.5 px-3 text-emerald-700 font-bold">{d.customerNotificationType}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
