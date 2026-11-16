"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FileSpreadsheet, Plus, Search } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function SupplierPricingPage() {
  const { supplierPricing } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = supplierPricing.filter(
    (p) =>
      p.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.country.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.operator.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Supplier Purchase Cost Decks
            </h1>
            <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded uppercase">
              UPSTREAM BUY RATES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Purchase costs agreed with upstream Nepal provider and international transit carriers
          </p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Supplier Carrier</TableHead>
                <TableHead className="py-2.5 px-3">Destination Country</TableHead>
                <TableHead className="py-2.5 px-3">Target Operator</TableHead>
                <TableHead className="py-2.5 px-3">Traffic Category</TableHead>
                <TableHead className="py-2.5 px-3">Purchase Cost / SMS</TableHead>
                <TableHead className="py-2.5 px-3">Currency</TableHead>
                <TableHead className="py-2.5 px-3">Updated Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((prc) => (
                <TableRow key={prc.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/suppliers/${prc.supplierId}`} className="text-blue-600 hover:underline">
                      {prc.supplierName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{prc.country}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{prc.operator}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-bold text-[10px]">
                      {prc.trafficType}
                    </span>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-emerald-700 text-xs">
                    ${prc.costPerSms.toFixed(4)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3">{prc.currency}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-400">{formatDateTime(prc.updatedAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
