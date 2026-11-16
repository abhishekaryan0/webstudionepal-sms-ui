"use client";

import React, { useState } from "react";
import Link from "next/link";
import { History, Search, Download } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function TransactionsPage() {
  const { transactions } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = transactions.filter(
    (t) =>
      t.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.reference.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Financial Transaction Ledger
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              AUDITED ENTRIES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Immutable financial history of wholesale prepayment deposits, traffic settlements, and balance adjustments
          </p>
        </div>

        <Button
          onClick={() => toast.success("Exported Ledger to CSV")}
          variant="outline" size="sm"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Ledger CSV</span>
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="p-3 border-b border-slate-200">
          <div className="relative w-72 font-mono">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search by TxID, customer, ref..."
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
                <TableHead className="py-2.5 px-3">Transaction ID</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Type</TableHead>
                <TableHead className="py-2.5 px-3">Amount</TableHead>
                <TableHead className="py-2.5 px-3">Balance After</TableHead>
                <TableHead className="py-2.5 px-3">Reference & Memo</TableHead>
                <TableHead className="py-2.5 px-3">Performed By</TableHead>
                <TableHead className="py-2.5 px-3">Timestamp</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {filtered.map((tx) => (
                <TableRow key={tx.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">{tx.id}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/customers/${tx.customerId}`} className="hover:underline">
                      {tx.customerName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3">
                    <span className="font-semibold text-slate-800">{tx.type}</span>
                  </TableCell>
                  <TableCell className={`py-2.5 px-3 font-bold text-xs ${tx.amount >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
                    {tx.amount >= 0 ? `+${formatCurrency(tx.amount)}` : formatCurrency(tx.amount)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{formatCurrency(tx.balanceAfter)}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-600">
                    <span className="font-bold text-slate-800">{tx.reference}</span> - {tx.description}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">{tx.performedBy}</TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-400">{formatDateTime(tx.timestamp)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
