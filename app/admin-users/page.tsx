"use client";

import React, { useState } from "react";
import Link from "next/link";
import { UserCog, Plus, Shield, CheckCircle2 } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "Super Administrator" | "NOC Operations Lead" | "Carrier Billing Specialist" | "Security Officer";
  status: "Active" | "Suspended";
  lastLogin: string;
}

const INITIAL_ADMINS: AdminUser[] = [
  {
    id: "USR-01",
    name: "Samir Chaudhary",
    email: "admin@salesboostify.com",
    role: "Super Administrator",
    status: "Active",
    lastLogin: "2024-11-12T07:40:00Z",
  },
  {
    id: "USR-02",
    name: "Sunil Shrestha",
    email: "noc.lead@salesboostify.com",
    role: "NOC Operations Lead",
    status: "Active",
    lastLogin: "2024-11-12T06:15:00Z",
  },
  {
    id: "USR-03",
    name: "Pooja Karki",
    email: "billing@salesboostify.com",
    role: "Carrier Billing Specialist",
    status: "Active",
    lastLogin: "2024-11-11T18:00:00Z",
  },
];

export default function AdminUsersPage() {
  const [admins, setAdmins] = useState(INITIAL_ADMINS);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Platform Admin Users & Access Control
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              RBAC USERS
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage NOC engineers, billing operators, and system administrator access credentials
          </p>
        </div>

        <button
          onClick={() => toast.info("Admin invitation workflow")}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Invite Admin User</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-sans">Full Name</th>
                <th className="py-2.5 px-3">Email Address</th>
                <th className="py-2.5 px-3 font-sans">Role Permission</th>
                <th className="py-2.5 px-3">Last Active</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map((admin) => (
                <tr key={admin.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-sans font-bold text-slate-900">{admin.name}</td>
                  <td className="py-2.5 px-3 text-blue-600">{admin.email}</td>
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">{admin.role}</td>
                  <td className="py-2.5 px-3 text-slate-500">{formatDateTime(admin.lastLogin)}</td>
                  <td className="py-2.5 px-3">
                    <StatusBadge status={admin.status} />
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
