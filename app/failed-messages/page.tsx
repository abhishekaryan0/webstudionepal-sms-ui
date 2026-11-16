"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCw, ExternalLink } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatDateTime } from "@/lib/utils";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function FailedMessagesPage() {
  const { messages } = useAppData();
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  const failedMessages = messages.filter(
    (m) => m.deliveryStatus === "UNDELIV" || m.deliveryStatus === "REJECTD" || m.deliveryStatus === "EXPIRED"
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Failed & Undelivered Message Console
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Audit rejected submissions, unallocated MSISDNs, carrier error codes, and expired deliveries
        </p>
      </div>

      <Card className="overflow-hidden">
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
              {failedMessages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-slate-400">
                    No failed messages recorded.
                  </TableCell>
                </TableRow>
              ) : (
                failedMessages.map((m) => (
                  <TableRow key={m.internalMessageId} className="hover:bg-rose-50/30">
                    <TableCell className="py-2.5 px-3 font-bold text-rose-600">{m.internalMessageId}</TableCell>
                    <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{m.customerName}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900">{m.destinationNumber}</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span className="text-slate-800 block">{m.supplierName}</span>
                      <span className="text-blue-700 font-bold">{m.supplierMessageId}</span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-rose-700 font-bold">{m.supplierResponseCode}</TableCell>
                    <TableCell className="py-2.5 px-3"><StatusBadge status={m.deliveryStatus} /></TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(m.submissionTime)}</TableCell>
                    <TableCell className="py-2.5 px-3 text-right font-sans">
                      <Button
                        onClick={() => setSelectedMessage(m)}
                        variant="ghost-primary" size="xs"
                      >
                        Inspect
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
