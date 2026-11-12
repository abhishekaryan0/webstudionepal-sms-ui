"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, RotateCw, ExternalLink } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatDateTime } from "@/lib/utils";
import { SmsMessage } from "@/types";

export default function PendingMessagesPage() {
  const { messages } = useAppData();
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);

  const pendingMessages = messages.filter((m) => m.deliveryStatus === "PENDING");

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Pending & In-Flight Message Buffer
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Messages accepted by Sales Boostify and submitted to upstream carriers, currently awaiting final DLR
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Internal Msg ID</th>
                <th className="py-2.5 px-3 font-sans">Customer</th>
                <th className="py-2.5 px-3">Destination MSISDN</th>
                <th className="py-2.5 px-3">Upstream Supplier & MsgID</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Submitted At</th>
                <th className="py-2.5 px-3 text-right font-sans">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pendingMessages.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">
                    No pending messages in queue.
                  </td>
                </tr>
              ) : (
                pendingMessages.map((m) => (
                  <tr key={m.internalMessageId} className="hover:bg-amber-50/30">
                    <td className="py-2.5 px-3 font-bold text-amber-600">{m.internalMessageId}</td>
                    <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{m.customerName}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{m.destinationNumber}</td>
                    <td className="py-2.5 px-3">
                      <span className="text-slate-800 block">{m.supplierName}</span>
                      <span className="text-blue-700 font-bold">{m.supplierMessageId}</span>
                    </td>
                    <td className="py-2.5 px-3"><StatusBadge status={m.deliveryStatus} /></td>
                    <td className="py-2.5 px-3 text-slate-500">{formatDateTime(m.submissionTime)}</td>
                    <td className="py-2.5 px-3 text-right font-sans">
                      <button
                        onClick={() => setSelectedMessage(m)}
                        className="px-2 py-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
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
