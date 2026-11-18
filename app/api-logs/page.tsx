"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Terminal, Search, RefreshCw, Eye, CheckCircle2, AlertCircle, FileCode } from "lucide-react";
import { monitoringApi, ApiLogRecord } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export default function ApiLogsPage() {
  const [logs, setLogs] = useState<ApiLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPayload, setSelectedPayload] = useState<{
    id: string;
    customer: string;
    endpoint: string;
    payload: string;
    timestamp: string;
  } | null>(null);

  const fetchLogs = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await monitoringApi.getApiLogs(100);
      if (res.success && Array.isArray(res.data)) {
        setLogs(res.data);
      }
    } catch (err) {
      console.error("Failed to load API request logs:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const filtered = logs.filter(
    (l) =>
      l.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.endpoint.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.ip.includes(searchTerm) ||
      l.requestPayload.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              HTTP REST Ingress API Request Logs
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              LIVE INGRESS
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Real-time auditing of incoming customer HTTP POST /v1/sms/send calls, latency, payloads, and status codes
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => fetchLogs(true)}
            variant="outline"
            size="sm"
            disabled={loading || refreshing}
            className="h-8 gap-1.5 text-xs text-slate-600 font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-blue-600" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 font-mono text-xs">
        <div className="relative w-80">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search customer, endpoint, IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 h-8 text-xs font-mono"
          />
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Showing <span className="font-bold text-slate-800">{filtered.length}</span> of {logs.length} logged requests
        </div>
      </div>

      <Card className="overflow-hidden border border-slate-200 shadow-xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-500 space-y-3 font-mono">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <p className="text-xs font-medium">Loading API request logs, please wait...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Terminal className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800 font-sans">No API Request Logs Found</h3>
            <p className="text-xs text-slate-500 font-mono max-w-sm mx-auto">
              {searchTerm
                ? "No HTTP logs match your active search filter."
                : "Incoming customer HTTP POST requests to /v1/sms/send will appear here in real time."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                  <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                  <TableHead className="py-2.5 px-3">Method & Endpoint</TableHead>
                  <TableHead className="py-2.5 px-3">Status Code</TableHead>
                  <TableHead className="py-2.5 px-3">Latency</TableHead>
                  <TableHead className="py-2.5 px-3">Client Source IP</TableHead>
                  <TableHead className="py-2.5 px-3">Payload Sample</TableHead>
                  <TableHead className="py-2.5 px-3 text-right">Inspect</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                      {log.customerName}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-blue-600">
                      {log.method} {log.endpoint}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                          log.statusCode >= 200 && log.statusCode < 300
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {log.statusCode}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700">{log.latencyMs} ms</TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600 font-mono">{log.ip}</TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-500 truncate max-w-[240px]" title={log.requestPayload}>
                      {log.requestPayload}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="xs"
                        className="h-6 px-2 text-[10px] font-mono text-slate-600 hover:text-blue-600"
                        onClick={() =>
                          setSelectedPayload({
                            id: log.id,
                            customer: log.customerName,
                            endpoint: `${log.method} ${log.endpoint}`,
                            payload: log.requestPayload,
                            timestamp: log.timestamp,
                          })
                        }
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>

      {/* Payload Inspection Dialog */}
      <Dialog open={!!selectedPayload} onOpenChange={(open) => !open && setSelectedPayload(null)}>
        <DialogContent className="max-w-xl font-mono text-xs">
          <DialogHeader>
            <DialogTitle className="text-sm font-sans flex items-center gap-2">
              <FileCode className="w-4 h-4 text-blue-600" />
              HTTP Request Payload Inspection
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {selectedPayload?.customer} &bull; {selectedPayload?.endpoint} &bull; {selectedPayload && formatDateTime(selectedPayload.timestamp)}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-2 bg-slate-900 text-slate-100 p-3 rounded-lg overflow-x-auto text-[11px] font-mono leading-relaxed max-h-72">
            <pre>{selectedPayload?.payload}</pre>
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="outline" size="sm" onClick={() => setSelectedPayload(null)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
