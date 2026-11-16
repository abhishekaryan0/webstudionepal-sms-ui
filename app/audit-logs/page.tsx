"use client";

import React, { useState } from "react";
import Link from "next/link";
import { History, Search, UserCheck } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function AuditLogsPage() {
  const { auditLogs } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = auditLogs.filter(
    (l) =>
      l.adminUser.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.resourceId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Super Admin Audit & Change Log
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Permanent administrative trail: Customer provisioning, route modification, wallet top-ups, and security alterations
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200">
          <div className="relative w-72 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search audit trail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 font-mono"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Timestamp</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Admin User</TableHead>
                <TableHead className="py-2.5 px-3">Action Type</TableHead>
                <TableHead className="py-2.5 px-3">Target Resource</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Details</TableHead>
                <TableHead className="py-2.5 px-3">Admin IP</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(log.timestamp)}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{log.adminUser}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200 text-[10px]">
                      {log.action}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-800">
                    {log.resourceType}: {log.resourceId}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-sans text-slate-600">{log.details}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">{log.ipAddress}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
