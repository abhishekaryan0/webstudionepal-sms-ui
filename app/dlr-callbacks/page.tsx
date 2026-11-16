"use client";

import React from "react";
import Link from "next/link";
import { ArrowRightLeft, Radio, KeyRound, CheckCircle2 } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";

export default function DlrCallbacksPage() {
  const { customers, httpAccounts, smppSessions } = useAppData();

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Customer DLR Return Channel Management
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Delivery receipt return channels: SMPP deliver_sm PDU streaming vs. HTTP Webhook callbacks
        </p>
      </div>

      <div className="space-y-4">
        {customers.map((c) => {
          const http = httpAccounts.find((h) => h.customerId === c.id);
          const sessions = smppSessions.filter((s) => s.customerId === c.id && s.status === "Bound");

          return (
            <div key={c.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <span className="font-bold text-slate-900 text-sm font-sans block">{c.name}</span>
                  <span className="text-[10px] text-slate-400">{c.id} &bull; {c.platformName}</span>
                </div>
                <StatusBadge status={c.status} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[11px]">
                {/* SMPP Deliver_sm */}
                <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-blue-700 font-sans">SMPP deliver_sm PDU Stream</strong>
                    <span className="text-slate-400">{sessions.length} Binds Bound</span>
                  </div>
                  <p className="text-slate-600">
                    Real-time binary PDU return directly into customer&apos;s bound SMPP receiver/transceiver sessions.
                  </p>
                  <span className="text-emerald-700 font-bold block">Status: Active & Queued</span>
                </div>

                {/* HTTP Webhook */}
                <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-cyan-800 font-sans">HTTP Webhook Callback</strong>
                    <span className="text-slate-400">REST POST</span>
                  </div>
                  <p className="text-slate-600 truncate" title={http?.callbackUrl}>
                    Target: {http?.callbackUrl || "Not configured"}
                  </p>
                  <span className="text-blue-700 font-bold block">
                    {http ? "Status: Webhook Listening (200 OK)" : "N/A for SMPP Only"}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
