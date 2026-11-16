"use client";

import React from "react";
import Link from "next/link";
import { Server, Cpu, HardDrive, Zap, Radio, CheckCircle2, ShieldCheck } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SystemHealthPage() {
  const { smppSessions } = useAppData();

  const services = [
    { name: "SMPP Daemon (Port 2775)", status: "Active", port: 2775, metric: `${smppSessions.length} sessions`, load: "12% CPU" },
    { name: "HTTP REST API Gateway", status: "Active", port: 443, metric: "38ms avg latency", load: "18% CPU" },
    { name: "Switching & Routing Core Engine", status: "Active", port: "IPC", metric: "542 TPS", load: "24% CPU" },
    { name: "DLR Processing & Normalizer", status: "Active", port: "Worker", metric: "0.2ms queue lag", load: "8% CPU" },
    { name: "PostgreSQL Database Engine", status: "Active", port: 5432, metric: "42 pool conns", load: "15% Memory" },
    { name: "Redis In-Memory State Cache", status: "Active", port: 6379, metric: "240k keys cached", load: "220 MB" },
    { name: "Circuit Breaker & Watchdog", status: "Active", port: "Daemon", metric: "Heartbeat 2s", load: "2% CPU" },
  ];

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          System Node Health & Infrastructure Matrix
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Real-time metrics for telecom switching daemons, socket listeners, and persistence pipelines
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="Overall Health Score"
          value="99.98%"
          subtitle="All 7 Core Daemons Operational"
          icon={CheckCircle2}
          highlightColor="emerald"
        />
        <StatCard
          title="Cluster CPU Utilization"
          value="24.5%"
          subtitle="Dual Intel Xeon 32-Core NOC"
          icon={Cpu}
          highlightColor="blue"
        />
        <StatCard
          title="Memory Consumption"
          value="8.4 GB / 32 GB"
          subtitle="High-throughput buffer allocated"
          icon={HardDrive}
          highlightColor="purple"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Daemon / Microservice</TableHead>
                <TableHead className="py-2.5 px-3">Interface / Port</TableHead>
                <TableHead className="py-2.5 px-3">State</TableHead>
                <TableHead className="py-2.5 px-3">Throughput / Metric</TableHead>
                <TableHead className="py-2.5 px-3">Resource Load</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {services.map((svc) => (
                <TableRow key={svc.name} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{svc.name}</TableCell>
                  <TableCell className="py-2.5 px-3 text-blue-600 font-bold">{svc.port}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={svc.status} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{svc.metric}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{svc.load}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
