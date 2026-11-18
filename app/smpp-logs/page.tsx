"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Terminal, Search, RefreshCw, Cpu, CheckCircle2, ShieldAlert } from "lucide-react";
import { monitoringApi, SmppPduLogRecord } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SmppLogsPage() {
  const [logs, setLogs] = useState<SmppPduLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchLogs = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await monitoringApi.getSmppLogs(100);
      if (res.success && Array.isArray(res.data)) {
        setLogs(res.data);
      }
    } catch (err) {
      console.error("Failed to load SMPP protocol logs:", err);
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
      l.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.remoteIp.includes(searchTerm)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              SMPP Server Protocol Command & PDU Logs
            </h1>
            <span className="text-[10px] font-mono font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded uppercase">
              PORT 2775 PDU STREAM
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Low-level binary protocol inspection: bind_transceiver, submit_sm, deliver_sm, and enquire_link PDUs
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
            placeholder="Search System ID, command, IP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 h-8 text-xs font-mono"
          />
        </div>
        <div className="text-xs text-slate-500 font-mono">
          Showing <span className="font-bold text-slate-800">{filtered.length}</span> of {logs.length} logged PDUs
        </div>
      </div>

      <Card className="overflow-hidden border border-slate-200 shadow-xs">
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-500 space-y-3 font-mono">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
            <p className="text-xs font-medium">Loading SMPP protocol logs, please wait...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Cpu className="w-8 h-8 text-slate-400 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800 font-sans">No SMPP Protocol Logs Captured</h3>
            <p className="text-xs text-slate-500 font-mono max-w-sm mx-auto">
              {searchTerm
                ? "No SMPP commands match your current search query."
                : "Active ESME customer connections on TCP port 2775 will stream PDU commands into this console."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="w-full text-xs text-left font-mono text-[11px]">
              <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                <TableRow>
                  <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                  <TableHead className="py-2.5 px-3">System ID</TableHead>
                  <TableHead className="py-2.5 px-3">Command PDU</TableHead>
                  <TableHead className="py-2.5 px-3">Sequence #</TableHead>
                  <TableHead className="py-2.5 px-3">Command Status</TableHead>
                  <TableHead className="py-2.5 px-3">Client IP</TableHead>
                  <TableHead className="py-2.5 px-3">PDU Payload Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-slate-100">
                {filtered.map((log) => (
                  <TableRow key={log.id} className="hover:bg-slate-50 transition-colors">
                    <TableCell className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.timestamp)}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-blue-600">{log.systemId}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                      <span className="px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded border border-slate-200 font-mono text-[10px]">
                        {log.command}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600">{log.sequenceNumber}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          log.commandStatus === "ESME_ROK"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {log.commandStatus}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-600">{log.remoteIp}</TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-700 truncate max-w-[320px]" title={log.details}>
                      {log.details}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
