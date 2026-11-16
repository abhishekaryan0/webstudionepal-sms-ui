"use client";

import React from "react";
import Link from "next/link";
import { Receipt, Download, FileText } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatCurrency, formatNumber, formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

export default function InvoicesPage() {
  const { invoices } = useAppData();

  const handleDownload = (invNum: string) => {
    toast.success(`Generated PDF statement for ${invNum}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Wholesale Statements & Customer Invoices
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              BILLING CYCLES
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Periodic settlement statements, CDR volume summaries, and remittance tracking
          </p>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3">Invoice #</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Customer</TableHead>
                <TableHead className="py-2.5 px-3">Billing Cycle Period</TableHead>
                <TableHead className="py-2.5 px-3">SMS Volume</TableHead>
                <TableHead className="py-2.5 px-3">Billed Amount</TableHead>
                <TableHead className="py-2.5 px-3">Due Date</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right font-sans">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {invoices.map((inv) => (
                <TableRow key={inv.id} className="hover:bg-slate-50">
                  <TableCell className="py-2.5 px-3 font-bold text-blue-600">{inv.invoiceNumber}</TableCell>
                  <TableCell className="py-2.5 px-3 font-sans font-semibold text-slate-800">
                    <Link href={`/customers/${inv.customerId}`} className="hover:underline">
                      {inv.customerName}
                    </Link>
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-700">{inv.period}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900">{formatNumber(inv.smsVolume)}</TableCell>
                  <TableCell className="py-2.5 px-3 font-bold text-slate-900 text-xs">
                    {formatCurrency(inv.amount)}
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-slate-500">{formatDateTime(inv.dueDate)}</TableCell>
                  <TableCell className="py-2.5 px-3">
                    <StatusBadge status={inv.status} />
                  </TableCell>
                  <TableCell className="py-2.5 px-3 text-right font-sans">
                    <Button
                      onClick={() => handleDownload(inv.invoiceNumber)}
                      variant="ghost-primary" size="xs"
                    >
                      PDF &rarr;
                    </Button>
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
