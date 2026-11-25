"use client";

import React from "react";
import { Plus, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface OperatorRuleRow {
  localId: string;
  id?: string;
  mcc: string;
  mnc: string;
  operatorName: string;
  country: string;
  matchMode: "EXACT_MCC_MNC" | "MCC_ONLY";
  priority: number;
  isActive: boolean;
}

export const COMMON_COUNTRIES = [
  { code: "BD", name: "Bangladesh" },
  { code: "NP", name: "Nepal" },
  { code: "IN", name: "India" },
  { code: "PK", name: "Pakistan" },
  { code: "LK", name: "Sri Lanka" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "SG", name: "Singapore" },
  { code: "MY", name: "Malaysia" },
  { code: "GB", name: "United Kingdom" },
  { code: "US", name: "United States" },
  { code: "CA", name: "Canada" },
  { code: "AU", name: "Australia" },
  { code: "DE", name: "Germany" },
  { code: "FR", name: "France" },
];

export function createEmptyOperatorRow(index = 1): OperatorRuleRow {
  return {
    localId: `op-row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    mcc: "",
    mnc: "",
    operatorName: "",
    country: "",
    matchMode: "EXACT_MCC_MNC",
    priority: index,
    isActive: true,
  };
}

export function validateOperatorRules(rows: OperatorRuleRow[]): {
  valid: boolean;
  rowErrors: Record<string, string>;
  summaryError: string | null;
} {
  const rowErrors: Record<string, string> = {};
  if (!rows || rows.length === 0) {
    return {
      valid: false,
      rowErrors,
      summaryError: "At least one MCC/MNC operator matching rule is required.",
    };
  }

  const seenKeys = new Set<string>();
  let summaryError: string | null = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    const mcc = row.mcc.trim();
    const mnc = row.mnc.trim();

    if (!/^[0-9]{3}$/.test(mcc)) {
      rowErrors[row.localId] = "MCC must be exactly 3 numeric digits (e.g. 470).";
      if (!summaryError) summaryError = `Rule #${i + 1}: ${rowErrors[row.localId]}`;
      continue;
    }

    if (row.matchMode === "EXACT_MCC_MNC") {
      if (!/^[0-9]{2,3}$/.test(mnc)) {
        rowErrors[row.localId] = "MNC must be 2 or 3 numeric digits for Exact MCC + MNC mode (e.g. 01).";
        if (!summaryError) summaryError = `Rule #${i + 1}: ${rowErrors[row.localId]}`;
        continue;
      }
    }

    if (!Number.isInteger(Number(row.priority)) || Number(row.priority) < 1) {
      rowErrors[row.localId] = "Match Priority must be a positive integer (1 or higher).";
      if (!summaryError) summaryError = `Rule #${i + 1}: ${rowErrors[row.localId]}`;
      continue;
    }

    const dedupeKey =
      row.matchMode === "EXACT_MCC_MNC" ? `${mcc}-${mnc}-EXACT_MCC_MNC` : `${mcc}-*-MCC_ONLY`;
    if (seenKeys.has(dedupeKey)) {
      rowErrors[row.localId] = `Duplicate rule for MCC ${mcc}${
        row.matchMode === "EXACT_MCC_MNC" ? ` / MNC ${mnc}` : " (MCC Only)"
      }.`;
      if (!summaryError) summaryError = `Rule #${i + 1}: ${rowErrors[row.localId]}`;
      continue;
    }
    seenKeys.add(dedupeKey);
  }

  return {
    valid: Object.keys(rowErrors).length === 0 && !summaryError,
    rowErrors,
    summaryError,
  };
}

interface OperatorMccMncRulesProps {
  rows: OperatorRuleRow[];
  onChange: (rows: OperatorRuleRow[]) => void;
  rowErrors?: Record<string, string>;
}

export function OperatorMccMncRules({ rows, onChange, rowErrors = {} }: OperatorMccMncRulesProps) {
  const handleAddRow = () => {
    onChange([...rows, createEmptyOperatorRow(rows.length + 1)]);
  };

  const handleRemoveRow = (localId: string) => {
    if (rows.length <= 1) return;
    onChange(rows.filter((r) => r.localId !== localId));
  };

  const updateRow = (localId: string, patch: Partial<OperatorRuleRow>) => {
    onChange(
      rows.map((r) => {
        if (r.localId !== localId) return r;
        const next = { ...r, ...patch };
        if (patch.matchMode === "MCC_ONLY") {
          next.mnc = "";
        }
        return next;
      })
    );
  };

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-slate-800 uppercase font-mono block">
            Operator Matching Rules (Manual MCC / MNC)
          </span>
          <p className="text-[11px] text-slate-500">
            Matches verified or simulated mobile network MCC/MNC metadata. Leading zeros are preserved.
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={handleAddRow} className="h-7 text-xs">
          <Plus className="w-3.5 h-3.5" />
          <span>Add Operator Rule</span>
        </Button>
      </div>

      <div className="space-y-2.5">
        {rows.map((row, idx) => {
          const err = rowErrors[row.localId];
          return (
            <div
              key={row.localId}
              className={`p-2.5 bg-white border rounded-md space-y-2 ${
                err ? "border-rose-300 bg-rose-50/30" : "border-slate-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">
                  Operator Rule #{idx + 1}
                </span>
                {rows.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveRow(row.localId)}
                    className="h-6 w-6 text-slate-400 hover:text-rose-600"
                    title="Remove operator rule"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-600 font-medium mb-0.5">MCC *</label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder="470"
                    value={row.mcc}
                    onChange={(e) => updateRow(row.localId, { mcc: e.target.value.replace(/[^0-9]/g, "").slice(0, 3) })}
                    className="h-8 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 font-medium mb-0.5">
                    MNC {row.matchMode === "EXACT_MCC_MNC" ? "*" : "(N/A)"}
                  </label>
                  <Input
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    placeholder={row.matchMode === "MCC_ONLY" ? "Any" : "01"}
                    disabled={row.matchMode === "MCC_ONLY"}
                    value={row.matchMode === "MCC_ONLY" ? "" : row.mnc}
                    onChange={(e) => updateRow(row.localId, { mnc: e.target.value.replace(/[^0-9]/g, "").slice(0, 3) })}
                    className="h-8 text-xs font-mono disabled:bg-slate-100"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-600 font-medium mb-0.5">Match Mode *</label>
                  <Select
                    value={row.matchMode}
                    onValueChange={(v) => updateRow(row.localId, { matchMode: v as "EXACT_MCC_MNC" | "MCC_ONLY" })}
                  >
                    <SelectTrigger className="h-8 text-xs font-mono">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EXACT_MCC_MNC">Exact MCC + MNC</SelectItem>
                      <SelectItem value="MCC_ONLY">MCC Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 font-medium mb-0.5">Priority *</label>
                  <Input
                    type="number"
                    min={1}
                    max={999}
                    value={row.priority}
                    onChange={(e) => updateRow(row.localId, { priority: Number(e.target.value) })}
                    className="h-8 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-slate-600 font-medium mb-0.5">Country</label>
                  <Select
                    value={row.country || "NONE"}
                    onValueChange={(v) => updateRow(row.localId, { country: v === "NONE" ? "" : v })}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue placeholder="Optional" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="NONE">Not Specified</SelectItem>
                      {COMMON_COUNTRIES.map((c) => (
                        <SelectItem key={c.code} value={c.name}>
                          {c.name} ({c.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-600 font-medium mb-0.5">
                    Operator Name (Optional)
                  </label>
                  <Input
                    type="text"
                    placeholder="e.g. Grameenphone"
                    value={row.operatorName}
                    onChange={(e) => updateRow(row.localId, { operatorName: e.target.value })}
                    className="h-8 text-xs"
                  />
                </div>
                <div className="flex items-end pb-1">
                  <span className="text-[10px] font-mono text-slate-400">
                    {row.matchMode === "EXACT_MCC_MNC"
                      ? `Matches exact MCC=${row.mcc || "???"} and MNC=${row.mnc || "??"}`
                      : `Matches any operator under MCC=${row.mcc || "???"}`}
                  </span>
                </div>
              </div>

              {err && (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-600 font-medium pt-0.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{err}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
