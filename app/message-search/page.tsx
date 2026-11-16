"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Layers, ExternalLink, Filter } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function MessageSearchPage() {
  const { messages } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [destinationTerm, setDestinationTerm] = useState("");
  const [senderIdTerm, setSenderIdTerm] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  const filtered = messages.filter((m) => {
    const matchesGeneral =
      !searchTerm ||
      m.internalMessageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.supplierMessageId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.customerMessageRef.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.messageContent.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDest = !destinationTerm || m.destinationNumber.includes(destinationTerm);
    const matchesSender = !senderIdTerm || m.senderId.toLowerCase().includes(senderIdTerm.toLowerCase());

    return matchesGeneral && matchesDest && matchesSender;
  });

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Advanced Wholesale Message Lookup
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Search message content, sender masks, destination MSISDNs, and upstream delivery states
        </p>
      </div>

      {/* Search Filter Controls */}
      <Card className="p-4 font-mono text-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-slate-500 text-[11px] mb-1">Message Content / MsgID</label>
            <Input
              type="text"
              placeholder="e.g. OTP, verification code, SB-100001..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-slate-500 text-[11px] mb-1">Destination Number (MSISDN)</label>
            <Input
              type="text"
              placeholder="e.g. +9779841234567"
              value={destinationTerm}
              onChange={(e) => setDestinationTerm(e.target.value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-slate-500 text-[11px] mb-1">Sender ID / Mask</label>
            <Input
              type="text"
              placeholder="e.g. NTC_OTP, BOOSTIFY"
              value={senderIdTerm}
              onChange={(e) => setSenderIdTerm(e.target.value)}
              className="w-full"
            />
          </div>
        </div>
      </Card>

      {/* Results Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Internal ID</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Sender ID</TableHead>
                <TableHead className="py-2.5 px-3">Destination MSISDN</TableHead>
                <TableHead className="py-2.5 px-3">Message Content Preview</TableHead>
                <TableHead className="py-2.5 px-3">Upstream Supplier & MsgID</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <TableRow key={m.internalMessageId} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">{m.internalMessageId}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{m.customerName}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-800">{m.senderId}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{m.destinationNumber}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans text-slate-600 max-w-[220px] truncate" title={m.messageContent}>
                    {m.messageContent}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="text-slate-800 block">{m.supplierName}</span>
                    <span className="text-blue-700 font-bold">{m.supplierMessageId}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3"><StatusBadge status={m.deliveryStatus} /></TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-sans">
                    <Button
                      onClick={() => setSelectedMessage(m)}
                      variant="ghost-primary" size="xs"
                    >
                      Inspect
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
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
