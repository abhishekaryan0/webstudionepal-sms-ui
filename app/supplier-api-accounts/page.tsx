"use client";

import React from "react";
import Link from "next/link";
import { KeyRound, Globe, Copy, CheckCircle2 } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";

export default function SupplierApiAccountsPage() {
  const { suppliers } = useAppData();
  const httpSuppliers = suppliers.filter((s) => s.protocol === "HTTP");

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Upstream Supplier HTTP API Accounts
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          REST API credentials, authentication headers, and dispatch URLs for upstream suppliers
        </p>
      </div>

      <div className="space-y-4">
        {httpSuppliers.map((sup) => (
          <div key={sup.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm font-sans">{sup.name}</span>
                <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">{sup.id}</span>
              </div>
              <StatusBadge status={sup.status} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
              <div>
                <span className="text-slate-400 block mb-0.5">Base Endpoint URL:</span>
                <code className="bg-slate-100 p-2 rounded block text-slate-800">{sup.endpoint}</code>
              </div>
              <div>
                <span className="text-slate-400 block mb-0.5">DLR Ingress Webhook:</span>
                <code className="bg-slate-100 p-2 rounded block text-slate-800">{sup.dlrCallbackUrl}</code>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] pt-1">
              <div>
                <span className="text-slate-400 block">Auth Scheme:</span>
                <strong>{sup.authType}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">API Account ID:</span>
                <strong>{sup.username}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">API Key (Masked):</span>
                <span className="text-slate-600">••••••••••••••••••••••••</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
