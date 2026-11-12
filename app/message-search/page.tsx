"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, Layers, ExternalLink, Filter } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { SmsMessage } from "@/types";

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
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs font-mono text-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-slate-500 text-[11px] mb-1">Message Content / MsgID</label>
            <input
              type="text"
              placeholder="e.g. OTP, verification code, SB-100001..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-slate-500 text-[11px] mb-1">Destination Number (MSISDN)</label>
            <input
              type="text"
              placeholder="e.g. +9779841234567"
              value={destinationTerm}
              onChange={(e) => setDestinationTerm(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>
          <div>
            <label className="block text-slate-500 text-[11px] mb-1">Sender ID / Mask</label>
            <input
              type="text"
              placeholder="e.g. NTC_OTP, BOOSTIFY"
              value={senderIdTerm}
              onChange={(e) => setSenderIdTerm(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Internal ID</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Sender ID</th>
                <th className="py-2.5 px-3">Destination MSISDN</th>
                <th className="py-2.5 px-3">Message Content Preview</th>
                <th className="py-2.5 px-3">Upstream Supplier & MsgID</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((m) => (
                <tr key={m.internalMessageId} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-bold text-blue-600">{m.internalMessageId}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{m.customerName}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">{m.senderId}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{m.destinationNumber}</td>
                  <td className="py-2.5 px-3 font-sans text-slate-600 max-w-[220px] truncate" title={m.messageContent}>
                    {m.messageContent}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="text-slate-800 block">{m.supplierName}</span>
                    <span className="text-blue-700 font-bold">{m.supplierMessageId}</span>
                  </td>
                  <td className="py-2.5 px-3"><StatusBadge status={m.deliveryStatus} /></td>
                  <td className="py-2.5 px-3 text-right font-sans">
                    <button
                      onClick={() => setSelectedMessage(m)}
                      className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
