"use client";

import React, { useState } from "react";
import {
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Radio,
  Server,
  KeyRound,
  ShieldCheck,
  Send,
  CornerDownRight,
  Receipt,
  FileCode,
  Copy,
  ExternalLink,
} from "lucide-react";
import { SmsMessage } from "@/types";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

interface MessageDetailDrawerProps {
  message: SmsMessage | null;
  onClose: () => void;
}

export function MessageDetailDrawer({ message, onClose }: MessageDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"lifecycle" | "technical" | "payloads">("lifecycle");

  if (!message) return null;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="relative w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col z-10 border-l border-slate-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-blue-600 flex items-center justify-center font-mono font-bold text-sm">
              SB
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono font-bold text-sm text-white tracking-wider">
                  {message.internalMessageId}
                </h3>
                <StatusBadge status={message.deliveryStatus} />
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Upstream Provider ID: <span className="text-blue-400 font-semibold">{message.supplierMessageId}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => copyToClipboard(message.internalMessageId, "Internal ID")}
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Copy ID"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1 px-5 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
          <button
            onClick={() => setActiveTab("lifecycle")}
            className={`py-2.5 px-3 border-b-2 font-medium transition ${
              activeTab === "lifecycle"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Switching Lifecycle & Timeline
          </button>
          <button
            onClick={() => setActiveTab("technical")}
            className={`py-2.5 px-3 border-b-2 font-medium transition ${
              activeTab === "technical"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Connection & Routing Details
          </button>
          <button
            onClick={() => setActiveTab("payloads")}
            className={`py-2.5 px-3 border-b-2 font-medium transition ${
              activeTab === "payloads"
                ? "border-blue-600 text-blue-600 font-bold"
                : "border-transparent text-slate-600 hover:text-slate-900"
            }`}
          >
            Raw Headers & Payloads
          </button>
        </div>

        {/* Body content */}
        <div className="flex-1 overflow-y-auto navy-scroll p-5 space-y-5 text-xs">
          {activeTab === "lifecycle" && (
            <div className="space-y-5">
              {/* Message Payload Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-2">
                <div className="flex items-center justify-between text-slate-500 font-mono text-[11px]">
                  <span>MESSAGE CONTENT PAYLOAD</span>
                  <span>{message.messageContent.length} chars | {message.segments} segment(s)</span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded font-sans text-slate-800 text-xs leading-relaxed select-text">
                  {message.messageContent}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-slate-600 pt-1 font-mono text-[11px]">
                  <div><span className="text-slate-400">Sender ID:</span> <strong className="text-slate-800">{message.senderId}</strong></div>
                  <div><span className="text-slate-400">Destination:</span> <strong className="text-slate-800">{message.destinationNumber}</strong></div>
                  <div><span className="text-slate-400">Operator:</span> <strong className="text-blue-700">{message.operator} ({message.country})</strong></div>
                </div>
              </div>

              {/* End-to-End Switching Timeline */}
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-900 uppercase font-mono tracking-wider text-[11px]">
                  End-to-End Switching Event Flow
                </h4>

                <div className="relative pl-6 space-y-4 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {/* Step 1: Customer Ingress */}
                  <div className="relative">
                    <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-bold">
                      1
                    </div>
                    <div className="bg-white border border-slate-200 p-2.5 rounded-md shadow-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-semibold text-slate-800">Downstream Ingress Received</span>
                        <span className="text-slate-400 text-[10px]">{formatDateTime(message.submissionTime)}</span>
                      </div>
                      <p className="text-slate-600 mt-1">
                        Received via <strong className="text-slate-800">{message.connectionType}</strong> from customer{" "}
                        <strong className="text-blue-600">{message.customerName}</strong> ({message.sourceIp})
                      </p>
                      <div className="text-[10px] font-mono text-slate-500 mt-1">
                        Customer Ref: {message.customerMessageRef} &bull; Internal Assigned: {message.internalMessageId}
                      </div>
                    </div>
                  </div>

                  {/* Step 2: Route Evaluation */}
                  <div className="relative">
                    <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                      2
                    </div>
                    <div className="bg-white border border-slate-200 p-2.5 rounded-md shadow-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-semibold text-slate-800">Routing Engine Evaluation</span>
                        <span className="text-emerald-600 font-bold text-[10px]">ROUTE SELECTED</span>
                      </div>
                      <p className="text-slate-600 mt-1">
                        Applied Route: <strong className="text-slate-800">{message.routeName}</strong> (ID: {message.routeId})
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Target Upstream Provider: {message.supplierName} ({message.supplierId})
                      </p>
                    </div>
                  </div>

                  {/* Step 3: Upstream Dispatch */}
                  <div className="relative">
                    <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-cyan-600 text-white flex items-center justify-center text-[10px] font-bold">
                      3
                    </div>
                    <div className="bg-white border border-slate-200 p-2.5 rounded-md shadow-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-semibold text-slate-800">Dispatched to Upstream Provider</span>
                        <span className="text-cyan-700 font-bold text-[10px]">{message.supplierResponseLatencyMs}ms Latency</span>
                      </div>
                      <p className="text-slate-600 mt-1">
                        HTTP/REST request submitted to Nepal Supplier endpoint. Upstream returned{" "}
                        <span className="font-mono font-semibold text-emerald-700">{message.supplierResponseCode}</span>.
                      </p>
                      <div className="text-[10px] font-mono text-slate-500 mt-1">
                        Upstream Supplier Assigned Message ID: <strong className="text-blue-600">{message.supplierMessageId}</strong>
                      </div>
                    </div>
                  </div>

                  {/* Step 4: DLR Processing */}
                  <div className="relative">
                    <div className="absolute -left-6 top-0 w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">
                      4
                    </div>
                    <div className="bg-white border border-slate-200 p-2.5 rounded-md shadow-xs">
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-semibold text-slate-800">DLR Delivery Report Handled</span>
                        <span className="text-slate-400 text-[10px]">{formatDateTime(message.dlrReceivedTime || message.deliveryTime || message.submissionTime)}</span>
                      </div>
                      <p className="text-slate-600 mt-1">
                        Normalized Status: <StatusBadge status={message.deliveryStatus} />
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                        Downstream Client Notification: <strong>{message.customerCallbackStatus}</strong> via {message.connectionType === "SMPP" ? "deliver_sm PDU" : "HTTP Webhook"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "technical" && (
            <div className="space-y-4 font-mono">
              {/* Ingress Details */}
              <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2">
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-blue-600">
                  Customer & Ingress Channel
                </h5>
                <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
                  <div><span className="text-slate-400">Customer ID:</span> {message.customerId}</div>
                  <div><span className="text-slate-400">Customer Name:</span> {message.customerName}</div>
                  <div><span className="text-slate-400">Ingress Type:</span> {message.connectionType}</div>
                  <div><span className="text-slate-400">Source IP:</span> {message.sourceIp}</div>
                  <div><span className="text-slate-400">Client Message Ref:</span> {message.customerMessageRef}</div>
                  <div><span className="text-slate-400">Rate Billed:</span> {formatCurrency(message.sellingPrice)}</div>
                </div>
              </div>

              {/* Upstream & Egress */}
              <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2">
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-emerald-600">
                  Upstream Carrier Termination
                </h5>
                <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
                  <div><span className="text-slate-400">Supplier ID:</span> {message.supplierId}</div>
                  <div><span className="text-slate-400">Supplier Name:</span> {message.supplierName}</div>
                  <div><span className="text-slate-400">Supplier Msg ID:</span> {message.supplierMessageId}</div>
                  <div><span className="text-slate-400">Supplier Ack Latency:</span> {message.supplierResponseLatencyMs} ms</div>
                  <div><span className="text-slate-400">Route Applied:</span> {message.routeName}</div>
                  <div><span className="text-slate-400">Supplier Cost:</span> {formatCurrency(message.cost)}</div>
                </div>
              </div>

              {/* Financial Margin */}
              <div className="bg-white border border-slate-200 rounded-lg p-3.5 space-y-2">
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-purple-600">
                  Commercial Margin Calculation
                </h5>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Wholesale Selling Rate:</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(message.sellingPrice)}</span>
                </div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Upstream Purchase Cost:</span>
                  <span className="font-semibold text-slate-900">{formatCurrency(message.cost)}</span>
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-bold">
                  <span className="text-emerald-700">Gross Margin Profit:</span>
                  <span className="text-emerald-700">{formatCurrency(message.sellingPrice - message.cost)} ({(((message.sellingPrice - message.cost) / message.sellingPrice) * 100).toFixed(1)}%)</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === "payloads" && (
            <div className="space-y-4 font-mono text-[11px]">
              <div>
                <span className="text-slate-500 font-semibold mb-1 block">1. INGRESS REQUEST JSON (DOWNSTREAM CUSTOMER)</span>
                <pre className="p-3 bg-slate-900 text-slate-200 rounded-md overflow-x-auto text-[10px] leading-relaxed">
{JSON.stringify(
  {
    protocol: message.connectionType,
    client_ref: message.customerMessageRef,
    source_addr: message.senderId,
    destination_addr: message.destinationNumber,
    short_message: message.messageContent,
    data_coding: 0,
    esm_class: 0,
    registered_delivery: 1,
  },
  null,
  2
)}
                </pre>
              </div>

              <div>
                <span className="text-slate-500 font-semibold mb-1 block">2. UPSTREAM SUPPLIER DISPATCH (HTTP/REST POST)</span>
                <pre className="p-3 bg-slate-900 text-slate-200 rounded-md overflow-x-auto text-[10px] leading-relaxed">
{JSON.stringify(
  {
    endpoint: "https://api.nepalsms.net/v2/sms/bulk",
    method: "POST",
    headers: {
      Authorization: "Bearer np_live_sec_...",
      "Content-Type": "application/json",
      "X-Switching-Internal-ID": message.internalMessageId,
    },
    body: {
      to: message.destinationNumber,
      sender: message.senderId,
      content: message.messageContent,
    },
  },
  null,
  2
)}
                </pre>
              </div>

              <div>
                <span className="text-slate-500 font-semibold mb-1 block">3. UPSTREAM RESPONSE PAYLOAD</span>
                <pre className="p-3 bg-slate-900 text-slate-200 rounded-md overflow-x-auto text-[10px] leading-relaxed">
{JSON.stringify(
  {
    status_code: 200,
    latency_ms: message.supplierResponseLatencyMs,
    body: {
      status: "ACCEPTED",
      supplier_message_id: message.supplierMessageId,
      accepted_at: message.submissionTime,
      cost: message.cost,
    },
  },
  null,
  2
)}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500 font-mono">
            Status: <strong className="text-slate-800">{message.deliveryStatus}</strong>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold bg-slate-800 text-white rounded-md hover:bg-slate-700 transition"
          >
            Close Drawer
          </button>
        </div>
      </div>
    </div>
  );
}
