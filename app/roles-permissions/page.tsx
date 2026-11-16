"use client";

import React from "react";
import Link from "next/link";
import { Lock, Check, Shield } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function RolesPermissionsPage() {
  const permissions = [
    { module: "Dashboard & Live Monitor", superAdmin: true, noc: true, finance: true },
    { module: "Customer Management & Provisioning", superAdmin: true, noc: true, finance: false },
    { module: "SMPP Session Disconnect", superAdmin: true, noc: true, finance: false },
    { module: "Supplier Connectivity & API Keys", superAdmin: true, noc: false, finance: false },
    { module: "Routing Rules & Failover Config", superAdmin: true, noc: true, finance: false },
    { module: "Customer Wallets & Credit Top-Up", superAdmin: true, noc: false, finance: true },
    { module: "Rate Cards & Pricing", superAdmin: true, noc: false, finance: true },
    { module: "Security & Fraud Blocking", superAdmin: true, noc: true, finance: false },
    { module: "Admin User Management", superAdmin: true, noc: false, finance: false },
  ];

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Role-Based Access Control (RBAC) Matrix
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Permission matrix dividing operational capabilities between Super Admin, NOC Engineers, and Finance
        </p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Module / Capability</TableHead>
                <TableHead className="py-2.5 px-3 text-center">Super Administrator</TableHead>
                <TableHead className="py-2.5 px-3 text-center">NOC Operations</TableHead>
                <TableHead className="py-2.5 px-3 text-center">Finance & Billing</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {permissions.map((p) => (
                <TableRow key={p.module} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">{p.module}</TableCell>
                  <TableCell className="py-2.5 px-3 text-center">
                    {p.superAdmin ? <span className="text-emerald-600 font-bold">FULL ACCESS</span> : "-"}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-center">
                    {p.noc ? <span className="text-blue-600 font-bold">OPERATIONAL</span> : "-"}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-center">
                    {p.finance ? <span className="text-purple-600 font-bold">COMMERCIAL</span> : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
