"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Globe,
  ArrowLeft,
  Server,
  Zap,
  DollarSign,
  Activity,
  Layers,
  History,
  FileText,
  AlertTriangle,
  RotateCw,
  Copy,
  ExternalLink,
  Lock,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { MessageDetailDrawer } from "@/components/switching/message-detail-drawer";
import { formatCurrency, formatNumber, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { SmsMessage } from "@/types";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

import { suppliersApi, type SupplierRecord } from "@/lib/api-client";

export default function SupplierDetailPage() {
  const params = useParams();
  const supplierId = params?.id as string;
  const { suppliers, messages, dlrRecords, supplierPricing, supplierRequestLogs } = useAppData();

  const [liveSupplier, setLiveSupplier] = useState<SupplierRecord | null>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedMessage, setSelectedMessage] = useState<SmsMessage | null>(null);
  const [isPinging, setIsPinging] = useState(false);

  useEffect(() => {
    if (!supplierId) return;
    suppliersApi.getById(supplierId).then((res) => {
      if (res.success && res.data) {
        setLiveSupplier(res.data);
      }
    }).catch(() => {});
  }, [supplierId]);

  const fallbackSupplier = suppliers.find((s) => s.id === supplierId) || suppliers[0];
  const supplier = liveSupplier || fallbackSupplier;

  const supMessages = messages.filter((m) => m.supplierId === supplier.id);
  const supDlr = dlrRecords.filter((d) => d.supplierId === supplier.id);
  const supPricing = supplierPricing.filter((p) => p.supplierId === supplier.id);
  const supLogs = supplierRequestLogs.filter((l) => l.supplierId === supplier.id);
  const supErrors = supLogs.filter((l) => l.status !== "Success");

  const tabs = [
    { id: "overview", label: "1. Overview" },
    { id: "connectivity", label: "2. Connectivity" },
    { id: "api-config", label: "3. API Configuration" },
    { id: "traffic", label: `4. Traffic (${supMessages.length})` },
    { id: "message-logs", label: `5. Message Logs (${supLogs.length})` },
    { id: "dlr", label: `6. DLR Reports (${supDlr.length})` },
    { id: "pricing", label: "7. Pricing & Rate Card" },
    { id: "balance", label: "8. Balance & Invoices" },
    { id: "error-logs", label: `9. Error Logs (${supErrors.length})` },
  ];

  const handlePing = async () => {
    setIsPinging(true);
    try {
      const res = await suppliersApi.testConnection(supplier.id);
      if (res.data?.success) {
        toast.success(`Heartbeat to ${supplier.name} succeeded!`, {
          description: `Status: ${res.data.status} | Latency: ${res.data.latencyMs}ms`,
        });
      } else {
        toast.warning(`Heartbeat to ${supplier.name}: ${res.data?.status || "Degraded"}`, {
          description: res.data?.message || "Upstream returned non-200 or timeout",
        });
      }
      suppliersApi.getById(supplier.id).then((r) => {
        if (r.success && r.data) setLiveSupplier(r.data);
      }).catch(() => {});
    } catch (err: any) {
      toast.error("Heartbeat timed out", { description: err?.message });
    } finally {
      setIsPinging(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <Link
          href="/suppliers"
          className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-mono"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Upstream Suppliers
        </Link>

        <Card className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-lg bg-slate-900 text-white flex items-center justify-center font-bold text-lg font-mono">
              {supplier.country.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">{supplier.name}</h1>
                <StatusBadge status={supplier.connectionStatus} />
                <span className="text-xs font-mono bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-200 font-semibold">
                  {supplier.protocol} Gateway
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Upstream Provider ID: <strong className="text-slate-700">{supplier.id}</strong> &bull; Country: <strong>{supplier.country}</strong> &bull; Latency: <strong>{supplier.latencyMs}ms</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={handlePing}
              disabled={isPinging}
              variant="dark" size="sm"
            >
              <RotateCw className={`w-3.5 h-3.5 text-emerald-400 ${isPinging ? "animate-spin" : ""}`} />
              <span>Test Connection Ping</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList variant="line" className="bg-white rounded-t-lg px-2 overflow-x-auto navy-scroll font-mono">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Content */}
      <div className="bg-white border border-slate-200 border-t-0 rounded-b-lg p-5 shadow-xs min-h-[420px]">
        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard
                title="Carrier Deposit Balance"
                value={formatCurrency(supplier.balance, (supplier as any).currency || (supplier as any).defaultCurrency || "USD")}
                subtitle="Prepaid Upstream Credit"
                icon={DollarSign}
                highlightColor="emerald"
              />
              <StatCard
                title="Delivery Success Rate"
                value={`${supplier.deliverySuccessRate.toFixed(1)}%`}
                subtitle="Supplier Ack Target: 98%+"
                icon={Activity}
                highlightColor="blue"
              />
              <StatCard
                title="Current Throughput"
                value={`${supplier.currentTps} TPS`}
                subtitle={`Cap: ${supplier.tpsLimit} TPS`}
                icon={Zap}
                highlightColor="amber"
              />
              <StatCard
                title="Cost Per SMS"
                value={`$${((supplier as any).costPerSms ?? 0.0092).toFixed(4)}`}
                subtitle="Carrier Base Rate"
                icon={DollarSign}
                highlightColor="purple"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs pt-3 border-t border-slate-200">
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-2">
                <span className="font-bold text-slate-900 text-xs uppercase block text-blue-600">
                  Carrier Switching Profile
                </span>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">Supplier ID:</span>
                    <strong>{supplier.id}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">Target Protocol:</span>
                    <strong>{supplier.protocol} (v2.0)</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">HTTP Base Endpoint:</span>
                    <span className="truncate max-w-[220px]">{supplier.endpoint}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">Round-Trip Latency:</span>
                    <span className="text-emerald-700 font-bold">{supplier.latencyMs} ms</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Daily SMS Volume:</span>
                    <span>{formatNumber(supplier.dailyTraffic)} msgs</span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 border border-slate-200 rounded-lg space-y-2">
                <span className="font-bold text-slate-900 text-xs uppercase block text-emerald-600">
                  SLA & Timeout Parameters
                </span>
                <div className="space-y-1.5 text-slate-700">
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">Dispatch Timeout:</span>
                    <strong>{supplier.timeoutMs} ms</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">Failover Retries:</span>
                    <strong>{supplier.retryCount} Attempts before re-route</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200">
                    <span className="text-slate-400">Auth Method:</span>
                    <span>{supplier.authType}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Default Originator:</span>
                    <span>{supplier.defaultSenderId}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CONNECTIVITY */}
        {activeTab === "connectivity" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Upstream Dispatch Network Connectivity
            </h3>
            <div className="bg-slate-900 text-slate-200 rounded-lg p-4 space-y-2 border border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-white font-bold">Base API Host</span>
                <span className="text-emerald-400 font-bold">200 OK</span>
              </div>
              <code className="bg-slate-950 p-2 rounded block text-blue-400">
                {supplier.apiBaseUrl}
              </code>
            </div>

            <Card className="p-4 space-y-2">
              <span className="text-slate-600 font-semibold block">DLR Callback Ingress Webhook:</span>
              <code className="bg-slate-100 p-2 rounded block text-slate-800">
                {supplier.dlrCallbackUrl}
              </code>
            </Card>
          </div>
        )}

        {/* API CONFIG */}
        {activeTab === "api-config" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Supplier HTTP API Credentials (Masked)
            </h3>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block mb-0.5">API Username / Account:</span>
                  <Input
                    type="text"
                    readOnly
                    value={supplier.username || ""}
                    className="w-full"
                  />
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">API Secret Key (Masked):</span>
                  <Input
                    type="password"
                    readOnly
                    value="••••••••••••••••••••••••"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TRAFFIC */}
        {activeTab === "traffic" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Recent Dispatched SMS Traffic to {supplier.name}
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Internal ID</TableHead>
                    <TableHead className="py-2 px-3">Supplier MsgID</TableHead>
                    <TableHead className="py-2 px-3">Customer</TableHead>
                    <TableHead className="py-2 px-3">Destination</TableHead>
                    <TableHead className="py-2 px-3">Latency</TableHead>
                    <TableHead className="py-2 px-3">Status</TableHead>
                    <TableHead className="py-2 px-3 text-right">Inspect</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {supMessages.map((m) => (
                    <TableRow key={m.internalMessageId} className="hover:bg-slate-50">
                      <TableCell className="py-2 px-3 font-bold text-blue-600">{m.internalMessageId}</TableCell>
                      <TableCell className="py-2 px-3 text-emerald-700 font-bold">{m.supplierMessageId}</TableCell>
                      <TableCell className="py-2 px-3 font-sans font-semibold text-slate-800">{m.customerName}</TableCell>
                      <TableCell className="py-2 px-3">{m.destinationNumber}</TableCell>
                      <TableCell className="py-2 px-3">{m.supplierResponseLatencyMs} ms</TableCell>
                      <TableCell className="py-2 px-3"><StatusBadge status={m.deliveryStatus} /></TableCell>
                      <TableCell className="py-2 px-3 text-right font-sans">
                        <Button
                          onClick={() => setSelectedMessage(m)}
                          variant="link" className="h-auto p-0"
                        >
                          Inspect
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* MESSAGE LOGS */}
        {activeTab === "message-logs" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Outbound Dispatch Logs
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Timestamp</TableHead>
                    <TableHead className="py-2 px-3">Method & Endpoint</TableHead>
                    <TableHead className="py-2 px-3">Status Code</TableHead>
                    <TableHead className="py-2 px-3">Latency</TableHead>
                    <TableHead className="py-2 px-3">Result</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {supLogs.map((l) => (
                    <TableRow key={l.id} className="hover:bg-slate-50">
                      <TableCell className="py-2 px-3 text-slate-500">{l.timestamp.slice(11, 19)}</TableCell>
                      <TableCell className="py-2 px-3 text-slate-800 font-bold">{l.method} {l.endpoint}</TableCell>
                      <TableCell className="py-2 px-3 font-bold text-emerald-700">{l.statusCode}</TableCell>
                      <TableCell className="py-2 px-3">{l.latencyMs} ms</TableCell>
                      <TableCell className="py-2 px-3"><StatusBadge status={l.status} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* DLR */}
        {activeTab === "dlr" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              DLR Callbacks Received from {supplier.name}
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Internal ID</TableHead>
                    <TableHead className="py-2 px-3">Supplier MsgID</TableHead>
                    <TableHead className="py-2 px-3">Destination</TableHead>
                    <TableHead className="py-2 px-3">Raw Status</TableHead>
                    <TableHead className="py-2 px-3">Normalized DLR</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {supDlr.map((d) => (
                    <TableRow key={d.id} className="hover:bg-slate-50">
                      <TableCell className="py-2 px-3 font-bold text-blue-600">{d.internalMessageId}</TableCell>
                      <TableCell className="py-2 px-3 text-slate-700">{d.supplierMessageId}</TableCell>
                      <TableCell className="py-2 px-3">{d.destination}</TableCell>
                      <TableCell className="py-2 px-3 text-slate-700">{d.supplierStatus}</TableCell>
                      <TableCell className="py-2 px-3"><StatusBadge status={d.normalizedStatus} /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* PRICING */}
        {activeTab === "pricing" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Supplier Purchase Cost Deck
            </h3>
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <Table className="w-full text-xs text-left text-[11px]">
                <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                  <TableRow>
                    <TableHead className="py-2 px-3">Country</TableHead>
                    <TableHead className="py-2 px-3">Operator</TableHead>
                    <TableHead className="py-2 px-3">Traffic Category</TableHead>
                    <TableHead className="py-2 px-3">Purchase Cost</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100">
                  {supPricing.map((p) => (
                    <TableRow key={p.id} className="hover:bg-slate-50">
                      <TableCell className="py-2 px-3 font-bold text-slate-800">{p.country}</TableCell>
                      <TableCell className="py-2 px-3">{p.operator}</TableCell>
                      <TableCell className="py-2 px-3">{p.trafficType}</TableCell>
                      <TableCell className="py-2 px-3 font-bold text-emerald-700">${p.costPerSms.toFixed(4)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}

        {/* BALANCE */}
        {activeTab === "balance" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Prepaid Deposit Ledger
            </h3>
            <div className="border border-slate-200 rounded-lg p-4 bg-emerald-50">
              <span className="text-emerald-800 uppercase text-[11px] font-semibold">Available Prepaid Deposit</span>
              <div className="text-3xl font-bold text-emerald-900 mt-1">
                {formatCurrency(supplier.balance, (supplier as any).currency || (supplier as any).defaultCurrency || "USD")}
              </div>
              <span className="text-[10px] text-emerald-700 mt-1 block">
                Estimated coverage: ~{formatNumber(Math.round(supplier.balance / ((supplier as any).costPerSms || 0.0092)))} SMS at current rate
              </span>
            </div>
          </div>
        )}

        {/* ERROR LOGS */}
        {activeTab === "error-logs" && (
          <div className="space-y-4 font-mono text-xs">
            <h3 className="font-bold uppercase text-slate-700 text-xs">
              Upstream Error & Timeout Events
            </h3>
            {supErrors.length === 0 ? (
              <div className="p-6 text-center text-slate-400 border border-slate-200 rounded-lg">
                No active error logs for this supplier. Endpoint connection is healthy.
              </div>
            ) : (
              <div className="space-y-2">
                {supErrors.map((err) => (
                  <div key={err.id} className="p-3 bg-rose-50 border border-rose-200 rounded-md text-rose-800 text-[11px]">
                    <div className="flex justify-between font-bold">
                      <span>HTTP {err.statusCode} - {err.status}</span>
                      <span>{err.timestamp.slice(11, 19)}</span>
                    </div>
                    <div className="mt-1 font-mono">{err.endpoint} (Latency: {err.latencyMs}ms)</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Message Inspection Drawer */}
      <MessageDetailDrawer
        message={selectedMessage}
        onClose={() => setSelectedMessage(null)}
      />
    </div>
  );
}
