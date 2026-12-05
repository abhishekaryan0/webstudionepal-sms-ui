"use client";

import React, { useState } from "react";
import {
  BookOpen,
  ExternalLink,
  Code2,
  Copy,
  Check,
  Download,
  Terminal,
  ShieldCheck,
  Zap,
  Globe,
  Radio,
  Server,
  Layers,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ApiDocsPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const apiBase =
    process.env.NEXT_PUBLIC_API_URL ||
    (process.env.NEXT_PUBLIC_API_BASE_URL ? process.env.NEXT_PUBLIC_API_BASE_URL.replace(/\/api\/v1\/?$/, "") : null) ||
    (typeof window !== "undefined" && window.location.hostname.includes("webstudiosms.com")
      ? "https://sms.webstudiosms.com"
      : "http://localhost:5000");

  const docsUrl = `${apiBase}/api/v1/docs`;

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col p-6 space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-navy-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 text-cyan-400">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-white">
                  Developer Documentation & API
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  OpenAPI 3.1
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Gateway
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-0.5">
                Technical reference for WebstudioSMS SMS Gateway, message tracking, and delivery receipt webhooks.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`${apiBase}/api/v1/docs/openapi.json`}
            target="_blank"
            rel="noopener noreferrer"
            download="webstudiosms-openapi.json"
          >
            <Button
              variant="outline"
              size="sm"
              className="border-navy-700 bg-navy-900/60 hover:bg-navy-800 text-slate-200 text-xs h-9"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-cyan-400" />
              Download Spec
            </Button>
          </a>

          <a
            href={docsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button
              size="sm"
              className="bg-cyan-600 hover:bg-cyan-500 text-white text-xs h-9 font-medium shadow-md shadow-cyan-600/20"
            >
              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
              Open Standalone
            </Button>
          </a>
        </div>
      </div>

      {/* Quick Access Developer Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Production Host */}
        <div className="p-4 rounded-xl bg-navy-900/50 border border-navy-800/80 hover:border-cyan-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Globe className="w-3.5 h-3.5" /> Production Gateway Host
            </span>
            <button
              onClick={() =>
                copyToClipboard("https://sms.webstudiosms.com/api/v1", "host")
              }
              className="text-slate-500 hover:text-cyan-400 p-1 transition-colors"
              title="Copy base URL"
            >
              {copiedKey === "host" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div className="font-mono text-xs bg-navy-950 px-3 py-2 rounded-lg border border-navy-800 text-slate-200 truncate select-all">
            https://sms.webstudiosms.com/api/v1
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Target host for live production customer traffic, aggregators, & gateways.
          </p>
        </div>

        {/* Card 2: Authentication */}
        <div className="p-4 rounded-xl bg-navy-900/50 border border-navy-800/80 hover:border-cyan-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
            <span className="flex items-center gap-1.5 text-indigo-400 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> Customer Authentication
            </span>
            <button
              onClick={() =>
                copyToClipboard(
                  "Authorization: Bearer ws_sec_YOUR_API_SECRET",
                  "auth"
                )
              }
              className="text-slate-500 hover:text-indigo-400 p-1 transition-colors"
              title="Copy header format"
            >
              {copiedKey === "auth" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div className="font-mono text-xs bg-navy-950 px-3 py-2 rounded-lg border border-navy-800 text-slate-200 truncate select-all">
            Authorization: Bearer ws_sec_...
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Pass secret as Bearer token or <code className="text-cyan-400">X-API-Key</code> header.
          </p>
        </div>

        {/* Card 3: Quick cURL Example */}
        <div className="p-4 rounded-xl bg-navy-900/50 border border-navy-800/80 hover:border-cyan-500/40 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2 font-medium">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <Terminal className="w-3.5 h-3.5" /> Quick Submit cURL
            </span>
            <button
              onClick={() =>
                copyToClipboard(
                  `curl -X POST https://sms.webstudiosms.com/api/v1/sms/send \\\n  -H "Authorization: Bearer ws_sec_YOUR_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"to": "+9779841234567", "sender": "WEBSTUDIOSMS", "message": "Your verification code is 849201"}'`,
                  "curl"
                )
              }
              className="text-slate-500 hover:text-emerald-400 p-1 transition-colors"
              title="Copy cURL snippet"
            >
              {copiedKey === "curl" ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div className="font-mono text-xs bg-navy-950 px-3 py-2 rounded-lg border border-navy-800 text-slate-300 truncate select-all">
            POST /api/v1/sms/send
          </div>
          <p className="text-[11px] text-slate-400 mt-2">
            Instant carrier routing, LCR failover, real-time balance deduction & DLRs.
          </p>
        </div>
      </div>

      {/* Embedded Modern Interactive Documentation Frame */}
      <div className="flex-1 rounded-xl border border-navy-800 bg-navy-950 overflow-hidden shadow-2xl relative min-h-[750px]">
        <iframe
          src={docsUrl}
          title="WebstudioSMS API Documentation"
          className="w-full h-full min-h-[750px] border-0"
          allow="clipboard-read; clipboard-write"
        />
      </div>
    </div>
  );
}
