"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileSpreadsheet, Plus, Search, Filter } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";

export default function ClientPricingPage() {
  const { customerPricing, customers } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = customerPricing.filter(
    (p) =>
      p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.operator.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Customer Selling Rate Decks
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              DOWNSTREAM TARIFF
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Configured wholesale SMS selling rates per destination country, network operator, and traffic category
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left font-mono text-[11px]">
            <thead className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 font-sans">Customer Gateway</th>
                <th className="py-2.5 px-3">Country Destination</th>
                <th className="py-2.5 px-3">Network Operator</th>
                <th className="py-2.5 px-3">Traffic Category</th>
                <th className="py-2.5 px-3">Selling Rate / SMS</th>
                <th className="py-2.5 px-3">Billing Currency</th>
                <th className="py-2.5 px-3">Effective Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((prc) => (
                <tr key={prc.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/customers/${prc.customerId}`} className="text-blue-600 hover:underline">
                      {prc.customerName}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-900">{prc.country}</td>
                  <td className="py-2.5 px-3 text-slate-700">{prc.operator}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                      {prc.trafficType}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-blue-600 text-xs">
                    ${prc.ratePerSms.toFixed(4)}
                  </td>
                  <td className="py-2.5 px-3">{prc.currency}</td>
                  <td className="py-2.5 px-3 text-slate-400">{formatDateTime(prc.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
