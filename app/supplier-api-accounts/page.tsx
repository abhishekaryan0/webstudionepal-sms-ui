"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { KeyRound, Globe, Copy, CheckCircle2, RefreshCw, Loader2, ExternalLink } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { suppliersApi, type SupplierRecord, ApiClientError } from "@/lib/api-client";

export default function SupplierApiAccountsPage() {
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchSuppliers = useCallback(async () => {
    try {
      const res = await suppliersApi.list({ protocol: "HTTP" });
      if (res.success && res.data) {
        setSuppliers(res.data.items);
      }
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : "Failed to load supplier API accounts";
      toast.error(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchSuppliers();
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label} to clipboard`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Upstream Supplier HTTP API Accounts
            </h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded uppercase">
              {suppliers.length} HTTP Interfaces
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            REST API credentials, authentication headers, and dispatch URLs connecting to upstream carriers
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="h-8 text-xs font-mono self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {isLoading ? (
        <Card className="p-12 text-center text-slate-500 font-sans">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
          Loading upstream HTTP API accounts from database...
        </Card>
      ) : suppliers.length === 0 ? (
        <Card className="p-8 text-center text-slate-500 font-sans">
          No upstream HTTP API suppliers found. You can add one from the{" "}
          <Link href="/suppliers" className="text-blue-600 hover:underline">
            Suppliers Management page
          </Link>
          .
        </Card>
      ) : (
        <div className="space-y-4">
          {suppliers.map((sup) => (
            <Card key={sup.id} className="p-4 space-y-3 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm font-sans">{sup.name}</span>
                  <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.2 rounded font-bold">
                    {sup.code}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusBadge status={sup.status} />
                  <Button asChild variant="ghost" size="xs" className="h-6 text-[10px] text-blue-600">
                    <Link href={`/suppliers/${sup.id}`}>
                      Configure &rarr;
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-slate-400">Base Endpoint URL:</span>
                    {sup.apiBaseUrl && (
                      <button
                        onClick={() => handleCopy(sup.apiBaseUrl!, "Base URL")}
                        className="text-[10px] text-blue-600 hover:underline inline-flex items-center gap-0.5"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    )}
                  </div>
                  <code className="bg-slate-100 p-2 rounded block text-slate-800 truncate">
                    {sup.apiBaseUrl || "Not configured"}
                  </code>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-slate-400">DLR Ingress Webhook:</span>
                    {sup.dlrCallbackUrl && (
                      <button
                        onClick={() => handleCopy(sup.dlrCallbackUrl!, "DLR Webhook")}
                        className="text-[10px] text-blue-600 hover:underline inline-flex items-center gap-0.5"
                      >
                        <Copy className="w-3 h-3" /> Copy
                      </button>
                    )}
                  </div>
                  <code className="bg-slate-100 p-2 rounded block text-slate-800 truncate">
                    {sup.dlrCallbackUrl || "https://api.revoxtelecom.com/v1/supplier/dlr"}
                  </code>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px] pt-1 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 block">Auth Scheme:</span>
                  <strong>{sup.authType}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">API Account ID:</span>
                  <strong>{sup.username || "Not configured"}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">API Key / Secret:</span>
                  <span className="text-slate-600 font-mono">
                    {sup.hasApiKey || sup.hasPassword ? "••••••••••••••••••••••••" : "Not configured"}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
