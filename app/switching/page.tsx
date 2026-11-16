"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Cpu,
  ArrowRight,
  ArrowDown,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Server,
  Zap,
  RotateCw,
  ShieldCheck,
  Send,
  Layers,
  FileText,
  CornerDownRight,
  Activity,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SwitchingPage() {
  const { messages, suppliers, smppSessions, simulateIncomingTraffic } = useAppData();
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleSimulate = () => {
    setIsSimulating(true);
    simulateIncomingTraffic();
    toast.success("Simulated wholesale packet processed through switching lifecycle!");
    setTimeout(() => setIsSimulating(false), 500);
  };

  // Stage Statistics (Centralized mock metrics)
  const stats = {
    incoming: 2345000,
    valid: 2341200,
    rejected: 3800,
    queued: 1420,
    submitted: 2339780,
    supplierAccepted: 2338100,
    delivered: 2314719,
    failed: 23381,
  };

  const stages = [
    {
      id: "ingress",
      title: "1. Downstream Ingress",
      protocol: "SMPP 2775 & HTTP API",
      desc: "EJOIN EIMS, Kannel & REST gateway packets ingress",
      volume: `${formatNumber(stats.incoming)} msgs`,
      metric: "542 TPS Active",
      status: "Healthy",
      color: "blue",
    },
    {
      id: "auth",
      title: "2. Ingress Auth & Security",
      protocol: "IP Whitelist & HMAC",
      desc: "Source IP verified against firewall & balance check",
      volume: `${formatNumber(stats.valid)} passed`,
      metric: `${formatNumber(stats.rejected)} rejected`,
      status: "Healthy",
      color: "emerald",
    },
    {
      id: "validation",
      title: "3. Message Validation",
      protocol: "E.164 & Encoding",
      desc: "MSISDN format verification & segment calculation",
      volume: "100% Validated",
      metric: "0.2ms Latency",
      status: "Healthy",
      color: "blue",
    },
    {
      id: "id-gen",
      title: "4. Message ID Gen",
      protocol: "RT-xxxx Generation",
      desc: "Assign internal UUID & index customer message reference",
      volume: "Indexed",
      metric: "100% Unique",
      status: "Healthy",
      color: "cyan",
    },
    {
      id: "routing",
      title: "5. Routing Engine",
      protocol: "Route Table & LCR",
      desc: "Evaluates destination prefix (+977) & priority rules",
      volume: "Nepal Route (RG-NP-01)",
      metric: "Priority 1 Active",
      status: "Healthy",
      color: "indigo",
    },
    {
      id: "upstream",
      title: "6. Supplier Connector",
      protocol: "Nepal Provider HTTP v2",
      desc: "JSON payload dispatched to upstream carrier endpoint",
      volume: `${formatNumber(stats.supplierAccepted)} accepted`,
      metric: "38ms Latency",
      status: "Healthy",
      color: "blue",
    },
    {
      id: "dlr",
      title: "7. DLR Processing Engine",
      protocol: "SMPP deliver_sm / Webhook",
      desc: "Normalizes upstream DLR status to DELIVRD / UNDELIV",
      volume: `${formatNumber(stats.delivered)} delivered`,
      metric: "99.0% Success",
      status: "Healthy",
      color: "emerald",
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SMS Switching Engine Architecture & Lifecycle Console
            </h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded uppercase">
              CORE ROUTING ENGINE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Full end-to-end switching pipeline: Downstream Customer Ingress &rarr; Routing &rarr; Nepal Upstream Provider &rarr; DLR Return
          </p>
        </div>

        <Button
          onClick={handleSimulate}
          disabled={isSimulating}
          variant="dark" size="sm" className="self-start sm:self-auto"
        >
          <RotateCw className={`w-3.5 h-3.5 text-blue-400 ${isSimulating ? "animate-spin" : ""}`} />
          <span>Simulate Message Lifecycle</span>
        </Button>
      </div>

      {/* Stage Statistics Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 font-mono">
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-blue-600">
          <span className="text-[10px] text-slate-400 block uppercase">1. Incoming</span>
          <strong className="text-sm font-sans text-slate-900">{formatNumber(stats.incoming)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-emerald-600">
          <span className="text-[10px] text-slate-400 block uppercase">2. Valid</span>
          <strong className="text-sm font-sans text-emerald-700">{formatNumber(stats.valid)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-rose-500">
          <span className="text-[10px] text-slate-400 block uppercase">3. Rejected</span>
          <strong className="text-sm font-sans text-rose-600">{formatNumber(stats.rejected)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-amber-500">
          <span className="text-[10px] text-slate-400 block uppercase">4. Queued</span>
          <strong className="text-sm font-sans text-amber-700">{formatNumber(stats.queued)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-blue-600">
          <span className="text-[10px] text-slate-400 block uppercase">5. Submitted</span>
          <strong className="text-sm font-sans text-slate-900">{formatNumber(stats.submitted)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-cyan-600">
          <span className="text-[10px] text-slate-400 block uppercase">6. Upstream Ack</span>
          <strong className="text-sm font-sans text-cyan-800">{formatNumber(stats.supplierAccepted)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-emerald-600">
          <span className="text-[10px] text-slate-400 block uppercase">7. Delivered</span>
          <strong className="text-sm font-sans text-emerald-600">{formatNumber(stats.delivered)}</strong>
        </div>
        <div className="bg-white border border-slate-200 p-2.5 rounded shadow-xs border-l-2 border-l-rose-600">
          <span className="text-[10px] text-slate-400 block uppercase">8. Failed</span>
          <strong className="text-sm font-sans text-rose-600">{formatNumber(stats.failed)}</strong>
        </div>
      </div>

      {/* Visual Flow Diagram */}
      <div className="bg-slate-900 text-slate-200 rounded-lg p-5 border border-slate-800 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h2 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
              Visual Switching Engine Pipeline Architecture
            </h2>
          </div>
          <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 status-pulse-green"></span>
            ALL 7 STAGES ONLINE
          </span>
        </div>

        {/* Pipeline Nodes */}
        <div className="grid grid-cols-1 md:grid-cols-7 gap-3 relative">
          {stages.map((stg, idx) => (
            <div
              key={stg.id}
              className="bg-slate-950 border border-slate-800 rounded-lg p-3 flex flex-col justify-between hover:border-blue-500 transition relative group"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono text-blue-400 font-bold uppercase">{stg.title}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                </div>
                <div className="text-[11px] font-bold text-white leading-tight font-sans mt-1">
                  {stg.protocol}
                </div>
                <p className="text-[10px] text-slate-400 mt-1 leading-snug">
                  {stg.desc}
                </p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-900 font-mono text-[10px]">
                <div className="text-emerald-400 font-semibold">{stg.volume}</div>
                <div className="text-slate-500">{stg.metric}</div>
              </div>

              {idx < stages.length - 1 && (
                <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 text-slate-600">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Live Switching Messages Table */}
      <Card className="overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            <h2 className="text-xs font-bold text-slate-900 uppercase font-mono tracking-wider">
              Real-Time Message Switching & State Mapping
            </h2>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Showing recent processed packet transmissions
          </span>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Internal Message ID</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Downstream Client</TableHead>
                <TableHead className="py-2.5 px-3">Client Reference</TableHead>
                <TableHead className="py-2.5 px-3">Destination</TableHead>
                <TableHead className="py-2.5 px-3">Selected Route</TableHead>
                <TableHead className="py-2.5 px-3">Upstream Provider</TableHead>
                <TableHead className="py-2.5 px-3">Supplier MsgID</TableHead>
                <TableHead className="py-2.5 px-3">Ack Latency</TableHead>
                <TableHead className="py-2.5 px-3">DLR State</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Inspect</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {messages.map((m) => (
                <TableRow key={m.internalMessageId} className="hover:bg-slate-50/80 transition">
                  <TableCell className="py-2.5 px-3">
                    <span className="font-bold text-blue-600">{m.internalMessageId}</span>
                    <span className="block text-[10px] text-slate-400">{m.submissionTime.slice(11, 19)}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-sans">
                    <span className="font-semibold text-slate-800 block">{m.customerName}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{m.connectionType}</span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">{m.customerMessageRef}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-800">{m.destinationNumber}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{m.routeName}</TableCell>
                  <TableCell className="py-2.5 px-3 font-medium text-slate-900">{m.supplierName}</TableCell>
                  <TableCell className="py-2.5 px-3 text-blue-700 font-bold">{m.supplierMessageId}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{m.supplierResponseLatencyMs} ms</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={m.deliveryStatus} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-sans">
                    <Button
                      onClick={() => setSelectedMessage(m)}
                      variant="ghost-primary" size="xs"
                    >
                      Detail
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
