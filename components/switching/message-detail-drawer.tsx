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
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MessageDetailDrawerProps {
  message: SmsMessage | null;
  onClose: () => void;
}

export function MessageDetailDrawer({ message: rawMessage, onClose }: MessageDetailDrawerProps) {
  const [activeTab, setActiveTab] = useState<"lifecycle" | "technical" | "payloads">("lifecycle");

  if (!rawMessage) return null;

  const content = (rawMessage as any).messageContent || (rawMessage as any).content || "";
  const destination = (rawMessage as any).destinationNumber || (rawMessage as any).destination || "";
  const country =
    (rawMessage as any).country ||
    (destination.startsWith("880")
      ? "Bangladesh"
      : destination.startsWith("977")
      ? "Nepal"
      : "International");
  const operator =
    (rawMessage as any).operator ||
    (destination.startsWith("880")
      ? "Grameenphone / Robi"
      : destination.startsWith("977")
      ? "Ncell / NTC"
      : "Direct Carrier");
  const connectionType =
    (rawMessage as any).connectionType || (rawMessage as any).protocol || "HTTP";
  const sourceIp = (rawMessage as any).sourceIp || "127.0.0.1";
  const customerMessageRef =
    (rawMessage as any).customerMessageRef || rawMessage.internalMessageId;

  const internalMessageId = (rawMessage as any).internalMessageId || (rawMessage as any).messageId || "N/A";
  const deliveryStatus = (rawMessage as any).deliveryStatus || (rawMessage as any).status || "SUBMITTED";
  const supplierMessageId =
    (rawMessage as any).supplierMessageId ||
    (rawMessage as any).fullTimeline?.[0]?.supplierMessageId ||
    "SUP-ACK-PROCESSED";
  const submissionTime = (rawMessage as any).submissionTime || (rawMessage as any).timestamp || new Date().toISOString();
  const customerName = (rawMessage as any).customerName || "Aryan";
  const supplierName = (rawMessage as any).supplierName || "EJOIN EIMS Gateway";
  const supplierResponseLatencyMs = (rawMessage as any).supplierResponseLatencyMs ?? (rawMessage as any).latencyMs ?? 35;
  const routeName = (rawMessage as any).routeName || (rawMessage as any).routeRuleName || "Nepal Direct Route";
  const clientCost = (rawMessage as any).clientCost ?? (rawMessage as any).price ?? 0.0145;
  const supplierCost = (rawMessage as any).supplierCost ?? (rawMessage as any).cost ?? 0.0092;

  const message = {
    ...rawMessage,
    internalMessageId,
    deliveryStatus,
    supplierMessageId,
    submissionTime,
    customerName,
    supplierName,
    supplierResponseLatencyMs,
    routeName,
    clientCost,
    supplierCost,
    messageContent: content,
    content,
    destinationNumber: destination,
    country,
    operator,
    connectionType,
    sourceIp,
    customerMessageRef,
  };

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
              RT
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
            <Button
              onClick={() => copyToClipboard(message.internalMessageId, "Internal ID")}
              variant="ghost"
              size="icon-sm"
              className="text-slate-400 hover:bg-slate-800 hover:text-white"
              title="Copy ID"
            >
              <Copy className="w-4 h-4" />
            </Button>
            <Button
              onClick={onClose}
              variant="ghost"
              size="icon-sm"
              className="text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Tab Controls */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
          <TabsList variant="line" className="px-5 bg-slate-50">
            <TabsTrigger value="lifecycle" className="py-2.5 px-3">
              Switching Lifecycle & Timeline
            </TabsTrigger>
            <TabsTrigger value="technical" className="py-2.5 px-3">
              Connection & Routing Details
            </TabsTrigger>
            <TabsTrigger value="payloads" className="py-2.5 px-3">
              Raw Headers & Payloads
            </TabsTrigger>
          </TabsList>
        </Tabs>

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
                        HTTP/REST request submitted to {message.supplierName || "Upstream Provider"} endpoint. Upstream returned{" "}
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
              <Card className="p-3.5 space-y-2">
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
              </Card>

              {/* Upstream & Egress */}
              <Card className="p-3.5 space-y-2">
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
              </Card>

              {/* Financial Margin */}
              <Card className="p-3.5 space-y-2">
                <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-purple-600">
                  Commercial Margin Calculation
                </h5>
                {(() => {
                  const sell = Number((message as any).sellingPrice ?? (message as any).price ?? (message as any).clientCost ?? 0.0145);
                  const buy = Number((message as any).cost ?? (message as any).supplierCost ?? 0.0092);
                  const margin = sell - buy;
                  const marginPct = sell > 0 ? (margin / sell) * 100 : 0;
                  return (
                    <>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Wholesale Selling Rate:</span>
                        <span className="font-semibold text-slate-900">{formatCurrency(sell)}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Upstream Purchase Cost:</span>
                        <span className="font-semibold text-slate-900">{formatCurrency(buy)}</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] pt-1 border-t border-slate-100 font-bold">
                        <span className="text-emerald-700">Gross Margin Profit:</span>
                        <span className="text-emerald-700">
                          {formatCurrency(margin)} ({marginPct.toFixed(1)}%)
                        </span>
                      </div>
                    </>
                  );
                })()}
              </Card>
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
  (message.supplierName || "").toLowerCase().includes("bulksmsbd")
    ? {
        endpoint: "https://isms.bulksmsbd.info/api/sendsms",
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
          "X-Switching-Internal-ID": message.internalMessageId,
        },
        body: {
          api_key: "***",
          type: /[^\u0000-\u007F]/.test(message.messageContent || "") ? "unicode" : "text",
          phone: message.destinationNumber,
          senderid: message.senderId,
          message: message.messageContent,
        },
      }
    : {
        endpoint: `Upstream Carrier API (${message.supplierName || "Direct Carrier"})`,
        method: "POST",
        headers: {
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
    status_code: message.deliveryStatus === "UNDELIV" || message.deliveryStatus === "FAILED" ? 502 : 200,
    latency_ms: message.supplierResponseLatencyMs,
    body: {
      status:
        message.deliveryStatus === "DELIVRD"
          ? "DELIVRD"
          : message.supplierResponseCode || message.deliveryStatus || "ACCEPTED",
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
          <Button
            onClick={onClose}
            variant="dark" size="sm"
          >
            Close Drawer
          </Button>
        </div>
      </div>
    </div>
  );
}
