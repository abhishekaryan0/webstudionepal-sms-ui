"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Terminal, Search } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";

export default function SmppLogsPage() {
  const { smppLogs } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = smppLogs.filter(
    (l) =>
      l.systemId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.command.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          SMPP Server Protocol Command & PDU Logs
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Low-level binary protocol inspection: bind_transceiver, submit_sm, deliver_sm, and enquire_link PDUs
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">System ID</th>
                <th className="py-2.5 px-3">Command PDU</th>
                <th className="py-2.5 px-3">Sequence #</th>
                <th className="py-2.5 px-3">Command Status</th>
                <th className="py-2.5 px-3">Client IP</th>
                <th className="py-2.5 px-3">PDU Payload Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 text-slate-500">{formatDateTime(log.timestamp)}</td>
                  <td className="py-2.5 px-3 font-bold text-blue-600">{log.systemId}</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">
                    <span className="px-1.5 py-0.5 bg-slate-100 rounded border border-slate-200">
                      {log.command}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{log.sequenceNumber}</td>
                  <td className="py-2.5 px-3 font-bold text-emerald-700">{log.commandStatus}</td>
                  <td className="py-2.5 px-3 text-slate-600">{log.remoteIp}</td>
                  <td className="py-2.5 px-3 text-slate-700">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
