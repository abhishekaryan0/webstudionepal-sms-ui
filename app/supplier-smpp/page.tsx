"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Terminal,
  Globe,
  RotateCw,
  Plus,
  Radio,
  Server,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Activity,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { formatCurrency, formatNumber, cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  suppliersApi,
  SupplierRecord,
  CreateSupplierPayload,
} from "@/lib/api-client";

export default function SupplierSmppPage() {
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // New SMPP Carrier Form State
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    country: "International",
    host: "smsc.carrier.com",
    port: 2775,
    systemId: "",
    password: "",
    tpsLimit: 100,
    costPerSms: 0.01,
    balance: 0,
    defaultSenderId: "WEBSTUDIOSMS",
    notes: "",
  });

  const fetchSuppliers = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    try {
      const res = await suppliersApi.list({ protocol: "SMPP" });
      if (res.success && res.data) {
        setSuppliers(res.data.items || []);
      }
    } catch (err: any) {
      toast.error("Failed to load upstream SMPP carriers", {
        description: err?.message || "Please verify network connectivity.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
    const interval = setInterval(() => {
      fetchSuppliers(true);
    }, 25000);
    return () => clearInterval(interval);
  }, [fetchSuppliers]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await fetchSuppliers(true);
    toast.success("SMPP Carrier Telemetry Synchronized", {
      description: "Live outbound transceiver states synchronized.",
    });
  };

  const handleTestPing = async (supplier: SupplierRecord) => {
    setTestingId(supplier.id);
    try {
      const res = await suppliersApi.testConnection(supplier.id);
      if (res.success && res.data) {
        toast.success(`SMPP Handshake: ${res.data.status}`, {
          description: `${supplier.name} latency: ${res.data.latencyMs}ms. ${res.data.message || ""}`,
        });
        await fetchSuppliers(true);
      } else {
        toast.error(`Handshake Failed for ${supplier.name}`);
      }
    } catch (err: any) {
      toast.error(`Heartbeat Ping Failed`, {
        description: err?.message || `Unable to reach ${supplier.endpoint || supplier.name}`,
      });
    } finally {
      setTestingId(null);
    }
  };

  const handleToggleStatus = async (supplier: SupplierRecord) => {
    const nextStatus = supplier.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
    try {
      const res = await suppliersApi.toggleStatus(supplier.id, nextStatus);
      if (res.success) {
        toast.success(`Carrier Status Updated`, {
          description: `${supplier.name} is now ${nextStatus}.`,
        });
        await fetchSuppliers(true);
      }
    } catch (err: any) {
      toast.error(`Failed to update status`, {
        description: err?.message || "Operation failed",
      });
    }
  };

  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.systemId.trim()) {
      toast.error("Please fill in required fields (Carrier Name & System ID).");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = `${formData.host.trim()}:${formData.port}`;
      const payload: CreateSupplierPayload = {
        name: formData.name.trim(),
        code: formData.code.trim() || undefined,
        country: formData.country.trim() || "International",
        protocol: "SMPP",
        endpoint,
        apiBaseUrl: `smpp://${endpoint}`,
        authType: "SMPP_CREDENTIALS",
        username: formData.systemId.trim(),
        password: formData.password || undefined,
        tpsLimit: Number(formData.tpsLimit) || 100,
        costPerSms: Number(formData.costPerSms) || 0.01,
        balance: Number(formData.balance) || 0,
        defaultSenderId: formData.defaultSenderId.trim() || "WEBSTUDIOSMS",
        status: "ACTIVE",
        notes: formData.notes.trim() || undefined,
      };

      const res = await suppliersApi.create(payload);
      if (res.success) {
        toast.success("Upstream SMPP Carrier Provisioned", {
          description: `${payload.name} (${endpoint}) provisioned successfully.`,
        });
        setIsCreateOpen(false);
        setFormData({
          name: "",
          code: "",
          country: "International",
          host: "smsc.carrier.com",
          port: 2775,
          systemId: "",
          password: "",
          tpsLimit: 100,
          costPerSms: 0.01,
          balance: 0,
          defaultSenderId: "WEBSTUDIOSMS",
          notes: "",
        });
        await fetchSuppliers();
      }
    } catch (err: any) {
      toast.error("Failed to provision SMPP carrier", {
        description: err?.message || "Please check inputs and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const connectedCount = suppliers.filter(
    (s) => s.connectionStatus === "CONNECTED"
  ).length;

  const totalTps = suppliers.reduce(
    (sum, s) => sum + (s.currentTps || s.tpsLimit || 0),
    0
  );

  const avgLatency =
    suppliers.length > 0
      ? Math.round(
          suppliers.reduce((sum, s) => sum + (s.latencyMs || 0), 0) /
            suppliers.length
        )
      : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Upstream SMPP Client Connections
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              OUTBOUND SMPP v3.4
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Outbound SMPP v3.4 transceiver sessions connecting WebstudioSMS to upstream carrier SMSCs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleManualRefresh}
            disabled={refreshing}
            variant="outline"
            size="sm"
            className="font-mono text-xs"
          >
            <RefreshCw
              className={cn(
                "w-3.5 h-3.5 mr-1 text-slate-600",
                refreshing && "animate-spin"
              )}
            />
            <span>Sync Status</span>
          </Button>

          <Button
            onClick={() => setIsCreateOpen(true)}
            size="sm"
            className="font-mono text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Add SMPP Carrier</span>
          </Button>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          title="Total SMPP Carriers"
          value={suppliers.length}
          subtitle="Provisioned in Database"
          icon={Radio}
          highlightColor="blue"
        />
        <StatCard
          title="Active Connected Binds"
          value={connectedCount}
          subtitle={`${suppliers.length - connectedCount} Disconnected`}
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Configured Throughput"
          value={`${totalTps} TPS`}
          subtitle="SMSC Egress Capacity"
          icon={Zap}
          highlightColor="amber"
        />
        <StatCard
          title="Avg SMSC Latency"
          value={`${avgLatency} ms`}
          subtitle="Round-trip Heartbeat"
          icon={Activity}
          highlightColor="purple"
        />
      </div>

      {/* Main Content Area */}
      {loading && suppliers.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-sm font-mono text-slate-500">
            Loading upstream SMPP carriers, please wait...
          </p>
        </div>
      ) : suppliers.length === 0 ? (
        <Card className="p-8 text-center space-y-4 max-w-2xl mx-auto border-dashed border-2">
          <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Radio className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              No Upstream SMPP Carrier Connections Configured
            </h3>
            <p className="text-xs text-slate-500 font-mono mt-1 max-w-lg mx-auto leading-relaxed">
              WebstudioSMS currently terminates live wholesale traffic via HTTP upstream gateways.
              No dummy or synthetic SMPP carriers are seeded in the database. When upstream carrier SMSCs
              (such as EJOIN EIMS, direct telecom operators, or international aggregators) are contracted,
              provision their SMPP credentials and SMSC socket details here.
            </p>
          </div>
          <div className="pt-2">
            <Button onClick={() => setIsCreateOpen(true)} size="sm" className="font-mono text-xs">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Add Upstream SMPP Carrier
            </Button>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {suppliers.map((sup) => (
            <Card key={sup.id} className="p-4 space-y-3 font-mono text-xs shadow-xs hover:border-slate-300 transition">
              {/* Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-2.5 gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm font-sans">
                    {sup.name}
                  </span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold font-mono">
                    {sup.code || sup.id.slice(0, 8)}
                  </span>
                  <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-sans">
                    {sup.country}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={sup.connectionStatus || "DISCONNECTED"} />
                  <span
                    className={cn(
                      "text-[10px] px-2 py-0.5 rounded font-semibold uppercase font-mono",
                      sup.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-600 border border-slate-200"
                    )}
                  >
                    {sup.status}
                  </span>
                </div>
              </div>

              {/* Grid 1: Connectivity & System Credentials */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
                <div>
                  <span className="text-slate-400 block mb-0.5">SMSC Host & Port:</span>
                  <code className="bg-slate-100 p-2 rounded block text-slate-800 truncate" title={sup.endpoint || "N/A"}>
                    {sup.endpoint || sup.apiBaseUrl || "smsc.carrier.com:2775"}
                  </code>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">Bind Mode:</span>
                  <span className="bg-slate-100 p-2 rounded block text-slate-800 font-bold">
                    bind_transceiver (TRX)
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-0.5">System ID:</span>
                  <span className="bg-slate-100 p-2 rounded block text-slate-800 font-bold truncate">
                    {sup.username || "webstudiosms_system_id"}
                  </span>
                </div>
              </div>

              {/* Grid 2: Real-time Telemetry & Commercial */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] pt-1">
                <div>
                  <span className="text-slate-400 block">Round-trip Latency:</span>
                  <strong className={sup.latencyMs > 0 ? "text-emerald-700" : "text-slate-500"}>
                    {sup.latencyMs} ms
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Provisioned TPS:</span>
                  <strong className="text-blue-700">
                    {sup.currentTps || sup.tpsLimit || 100} TPS
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Cost / SMS:</span>
                  <strong className="text-slate-800">
                    ${(sup.costPerSms || 0.01).toFixed(4)}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Account Balance:</span>
                  <strong className="text-slate-800">
                    {formatCurrency(sup.balance || 0)}
                  </strong>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-[10px] text-slate-400 font-mono">
                  Enquire_Link: 30s Keep-Alive &bull; Enforce TRX Bind
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => handleTestPing(sup)}
                    disabled={testingId === sup.id}
                    variant="outline"
                    size="xs"
                    className="font-mono text-[11px]"
                  >
                    <RefreshCw
                      className={cn(
                        "w-3 h-3 mr-1 text-blue-600",
                        testingId === sup.id && "animate-spin"
                      )}
                    />
                    <span>{testingId === sup.id ? "Pinging SMSC..." : "Test Ping"}</span>
                  </Button>

                  <Button
                    onClick={() => handleToggleStatus(sup)}
                    variant="ghost"
                    size="xs"
                    className="font-mono text-[11px]"
                  >
                    {sup.status === "ACTIVE" ? "Disable" : "Enable"}
                  </Button>

                  <Button asChild variant="ghost" size="xs" className="font-mono text-[11px]">
                    <Link href={`/suppliers/${sup.id}`}>
                      <span>Profile</span>
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </Link>
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Provision Upstream SMPP Carrier Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono text-base">
              <Radio className="w-4 h-4 text-blue-600" />
              Provision Upstream SMPP Carrier
            </DialogTitle>
            <DialogDescription className="text-xs font-mono text-slate-500">
              Configure outbound SMPP v3.4 transceiver credentials and destination host to terminate SMS traffic.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSupplier} className="space-y-4 py-2 font-mono text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="smpp-name">Carrier Name *</Label>
                <Input
                  id="smpp-name"
                  placeholder="e.g. Carrier SMSC Global"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="h-8 font-sans text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="smpp-code">Carrier Code</Label>
                <Input
                  id="smpp-code"
                  placeholder="e.g. SUP-SMPP-01"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1 sm:col-span-2">
                <Label htmlFor="smpp-host">SMSC Host IP / Domain *</Label>
                <Input
                  id="smpp-host"
                  placeholder="e.g. smsc.carrier.com or 127.0.0.1"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  required
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="smpp-port">Port *</Label>
                <Input
                  id="smpp-port"
                  type="number"
                  placeholder="2775"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: Number(e.target.value) || 2775 })}
                  required
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="smpp-systemId">System ID (username) *</Label>
                <Input
                  id="smpp-systemId"
                  placeholder="e.g. webstudiosms_trx"
                  value={formData.systemId}
                  onChange={(e) => setFormData({ ...formData, systemId: e.target.value })}
                  required
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="smpp-password">Password *</Label>
                <Input
                  id="smpp-password"
                  type="password"
                  placeholder="Enter SMPP bind secret"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="smpp-country">Country / Region</Label>
                <Input
                  id="smpp-country"
                  placeholder="e.g. International / Nepal"
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="h-8 text-xs font-sans"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="smpp-tps">TPS Limit</Label>
                <Input
                  id="smpp-tps"
                  type="number"
                  value={formData.tpsLimit}
                  onChange={(e) => setFormData({ ...formData, tpsLimit: Number(e.target.value) || 50 })}
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="smpp-cost">Cost per SMS ($)</Label>
                <Input
                  id="smpp-cost"
                  type="number"
                  step="0.0001"
                  value={formData.costPerSms}
                  onChange={(e) => setFormData({ ...formData, costPerSms: Number(e.target.value) || 0.01 })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="smpp-sender">Default Sender ID</Label>
                <Input
                  id="smpp-sender"
                  placeholder="WEBSTUDIOSMS"
                  value={formData.defaultSenderId}
                  onChange={(e) => setFormData({ ...formData, defaultSenderId: e.target.value })}
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="smpp-balance">Initial Balance ($)</Label>
                <Input
                  id="smpp-balance"
                  type="number"
                  step="0.01"
                  value={formData.balance}
                  onChange={(e) => setFormData({ ...formData, balance: Number(e.target.value) || 0 })}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <DialogFooter className="pt-2 gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateOpen(false)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={submitting} className="font-mono text-xs">
                {submitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Provisioning Carrier...
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    Save & Provision SMPP Carrier
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
