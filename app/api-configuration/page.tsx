"use client";

import React from "react";
import Link from "next/link";
import { KeyRound, Server, Copy, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function ApiConfigurationPage() {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          System API & Daemon Configuration
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Public endpoints, TLS certificates, SMPP daemon port bindings, and callback ingress routes
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
          <h2 className="font-bold text-slate-900 text-sm font-sans text-blue-600 uppercase">
            SMPP Ingress Daemon Config
          </h2>
          <div className="space-y-2 text-[11px] text-slate-700">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-400">Daemon Listener:</span>
              <strong className="text-slate-900">0.0.0.0:2775 (TCP)</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-400">Public Host FQDN:</span>
              <strong className="text-blue-600">smpp.salesboostify.com</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-400">Protocol Spec:</span>
              <span>SMPP v3.4 (v5.0 compatible)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Enquire_Link Timeout:</span>
              <span>60,000 ms</span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-3">
          <h2 className="font-bold text-slate-900 text-sm font-sans text-cyan-600 uppercase">
            HTTP REST Ingress Daemon Config
          </h2>
          <div className="space-y-2 text-[11px] text-slate-700">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-400">Public HTTPS Endpoint:</span>
              <strong className="text-blue-600">https://api.salesboostify.com</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-400">TLS Encryption:</span>
              <strong className="text-emerald-700">TLS 1.3 Strict</strong>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-400">Send Route:</span>
              <span>/v1/sms/send (POST)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Rate Limiter Window:</span>
              <span>Sliding 1-Second Window</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
