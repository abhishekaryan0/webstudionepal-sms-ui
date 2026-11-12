"use client";

import React from "react";
import Link from "next/link";
import { Lock, Check, Shield } from "lucide-react";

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

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-sans">Module / Capability</th>
                <th className="py-2.5 px-3 text-center">Super Administrator</th>
                <th className="py-2.5 px-3 text-center">NOC Operations</th>
                <th className="py-2.5 px-3 text-center">Finance & Billing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permissions.map((p) => (
                <tr key={p.module} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{p.module}</td>
                  <td className="py-2.5 px-3 text-center">
                    {p.superAdmin ? <span className="text-emerald-600 font-bold">FULL ACCESS</span> : "-"}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {p.noc ? <span className="text-blue-600 font-bold">OPERATIONAL</span> : "-"}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {p.finance ? <span className="text-purple-600 font-bold">COMMERCIAL</span> : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
