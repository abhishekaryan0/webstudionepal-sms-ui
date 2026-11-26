"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Search,
  RefreshCw,
  Trash2,
  AlertCircle,
  Globe,
  CheckSquare,
  Square,
  ArrowUp,
  ArrowDown,
  Info,
} from "lucide-react";
import {
  operatorMasterApi,
  OperatorMasterCountry,
  OperatorMasterNetwork,
} from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export interface OperatorRuleRow {
  localId: string;
  id?: string;
  mobileNetworkId: string;
  mobileCountryId: string | null;
  countryName: string;
  mcc: string;
  mnc: string;
  operatorName: string;
  brandName?: string | null;
  matchMode: "EXACT_MCC_MNC" | "MCC_ONLY";
  priority: number;
  isActive: boolean;
}

export function isoToFlag(iso2?: string | null): string {
  if (!iso2 || iso2.length !== 2 || iso2 === "XX") return "🌐";
  const upper = iso2.toUpperCase();
  return String.fromCodePoint(...[...upper].map((c) => 127397 + c.charCodeAt(0)));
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
      summaryError: "Please select at least one operator from the country operator list.",
    };
  }

  const seenKeys = new Set<string>();
  let summaryError: string | null = null;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    if (!row.mobileNetworkId && !/^[0-9]{3}$/.test(row.mcc.trim())) {
      rowErrors[row.localId] = "Operator must reference a valid master MCC/MNC record.";
      if (!summaryError) summaryError = `Rule #${i + 1}: ${rowErrors[row.localId]}`;
      continue;
    }

    if (!Number.isInteger(Number(row.priority)) || Number(row.priority) < 1) {
      rowErrors[row.localId] = "Priority must be a positive integer (1 = highest).";
      if (!summaryError) summaryError = `Rule #${i + 1}: ${rowErrors[row.localId]}`;
      continue;
    }

    const dedupeKey =
      row.matchMode === "EXACT_MCC_MNC"
        ? `${row.mcc}-${row.mnc}-EXACT_MCC_MNC`
        : `${row.mcc}-*-MCC_ONLY`;
    if (seenKeys.has(dedupeKey)) {
      rowErrors[row.localId] = `Duplicate rule for MCC ${row.mcc}${
        row.matchMode === "EXACT_MCC_MNC" ? ` / MNC ${row.mnc}` : " (MCC Only)"
      }. Remove the duplicate or change match mode.`;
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
  selectedCountryId: string;
  onCountryChange: (countryId: string) => void;
  rows: OperatorRuleRow[];
  onChange: (rows: OperatorRuleRow[]) => void;
  rowErrors?: Record<string, string>;
}

export function OperatorMccMncRules({
  selectedCountryId,
  onCountryChange,
  rows,
  onChange,
  rowErrors = {},
}: OperatorMccMncRulesProps) {
  const [countries, setCountries] = useState<OperatorMasterCountry[]>([]);
  const [countrySearch, setCountrySearch] = useState("");
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [countryError, setCountryError] = useState<string | null>(null);

  const [operators, setOperators] = useState<OperatorMasterNetwork[]>([]);
  const [availableMccs, setAvailableMccs] = useState<string[]>([]);
  const [loadingOperators, setLoadingOperators] = useState(false);
  const [operatorError, setOperatorError] = useState<string | null>(null);
  const [operatorSearch, setOperatorSearch] = useState("");
  const [mccFilter, setMccFilter] = useState("ALL");

  // Load Countries from PostgreSQL Operator Master DB
  useEffect(() => {
    let active = true;
    setLoadingCountries(true);
    setCountryError(null);
    operatorMasterApi
      .listCountries()
      .then((res) => {
        if (!active) return;
        if (res.success) {
          setCountries(res.data || []);
        } else {
          setCountryError("Failed to load country master list.");
        }
      })
      .catch((err) => {
        if (active) setCountryError(err?.message || "Failed to load countries.");
      })
      .finally(() => {
        if (active) setLoadingCountries(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Load Operators whenever selectedCountryId changes
  const loadOperators = useCallback(async (countryId: string) => {
    if (!countryId) {
      setOperators([]);
      setAvailableMccs([]);
      return;
    }
    setLoadingOperators(true);
    setOperatorError(null);
    try {
      const res = await operatorMasterApi.getCountryOperators(countryId, {
        includeInactive: false,
        limit: 250,
      });
      if (res.success && res.data) {
        setOperators(res.data.operators || []);
        setAvailableMccs(res.data.availableMccs || []);
      } else {
        setOperatorError("Failed to fetch operators for this country.");
      }
    } catch (err: any) {
      setOperatorError(err?.message || "Error loading country operators.");
    } finally {
      setLoadingOperators(false);
    }
  }, []);

  useEffect(() => {
    setMccFilter("ALL");
    setOperatorSearch("");
    if (selectedCountryId) {
      loadOperators(selectedCountryId);
    } else {
      setOperators([]);
      setAvailableMccs([]);
    }
  }, [selectedCountryId, loadOperators]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return countries;
    return countries.filter(
      (c) =>
        c.countryName.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.callingCode.includes(q) ||
        c.mcc.includes(q)
    );
  }, [countries, countrySearch]);

  const selectedCountryObj = useMemo(
    () => countries.find((c) => c.id === selectedCountryId) || null,
    [countries, selectedCountryId]
  );

  const filteredOperators = useMemo(() => {
    const q = operatorSearch.trim().toLowerCase();
    return operators.filter((op) => {
      if (mccFilter !== "ALL" && op.mcc !== mccFilter) return false;
      if (!q) return true;
      return (
        op.operatorName.toLowerCase().includes(q) ||
        (op.brandName && op.brandName.toLowerCase().includes(q)) ||
        op.mcc.includes(q) ||
        op.mnc.includes(q)
      );
    });
  }, [operators, operatorSearch, mccFilter]);

  const selectedNetworkIds = useMemo(
    () => new Set(rows.map((r) => r.mobileNetworkId)),
    [rows]
  );

  const toggleOperatorSelection = (op: OperatorMasterNetwork) => {
    if (selectedNetworkIds.has(op.id)) {
      onChange(rows.filter((r) => r.mobileNetworkId !== op.id));
    } else {
      const nextPriority = rows.length > 0 ? Math.max(...rows.map((r) => Number(r.priority) || 1)) + 1 : 1;
      const newRow: OperatorRuleRow = {
        localId: `op-${op.id}-${Date.now()}`,
        mobileNetworkId: op.id,
        mobileCountryId: op.mobileCountryId,
        countryName: op.country?.countryName || selectedCountryObj?.countryName || "Shared International",
        mcc: op.mcc,
        mnc: op.mnc,
        operatorName: op.operatorName,
        brandName: op.brandName,
        matchMode: "EXACT_MCC_MNC",
        priority: nextPriority,
        isActive: true,
      };
      onChange([...rows, newRow]);
    }
  };

  const handleSelectAll = () => {
    const existingIds = new Set(rows.map((r) => r.mobileNetworkId));
    let maxPrio = rows.length > 0 ? Math.max(...rows.map((r) => Number(r.priority) || 1)) : 0;
    const additions: OperatorRuleRow[] = [];

    for (const op of filteredOperators) {
      if (!op.isActive || !["OPERATIONAL", "ASSIGNED"].includes(op.assignmentStatus)) continue;
      if (existingIds.has(op.id)) continue;
      maxPrio++;
      additions.push({
        localId: `op-${op.id}-${Date.now()}-${maxPrio}`,
        mobileNetworkId: op.id,
        mobileCountryId: op.mobileCountryId,
        countryName: op.country?.countryName || selectedCountryObj?.countryName || "Shared International",
        mcc: op.mcc,
        mnc: op.mnc,
        operatorName: op.operatorName,
        brandName: op.brandName,
        matchMode: "EXACT_MCC_MNC",
        priority: maxPrio,
        isActive: true,
      });
    }
    if (additions.length > 0) {
      onChange([...rows, ...additions]);
    }
  };

  const handleClearSelection = () => {
    onChange([]);
  };

  const updateRow = (localId: string, patch: Partial<OperatorRuleRow>) => {
    onChange(rows.map((r) => (r.localId === localId ? { ...r, ...patch } : r)));
  };

  const moveRowPriority = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= rows.length) return;
    const copy = [...rows];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved!);
    // Re-number priorities sequentially 1..N
    onChange(copy.map((r, i) => ({ ...r, priority: i + 1 })));
  };

  return (
    <div className="p-3 bg-slate-50 border border-slate-200 rounded-md space-y-3">
      {/* Step 1: Country Selection */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-800 uppercase font-mono">
            Step 1: Select Country *
          </span>
          {selectedCountryId && (
            <span className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-200">
              MCC: {availableMccs.join(", ") || selectedCountryObj?.mcc || "—"}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Filter countries (name, ISO, calling code, MCC)..."
              value={countrySearch}
              onChange={(e) => setCountrySearch(e.target.value)}
              className="pl-8 h-8 text-xs font-mono bg-white"
            />
          </div>

          <Select
            value={selectedCountryId || "NONE"}
            onValueChange={(val) => {
              if (val === "NONE") return;
              if (val !== selectedCountryId && rows.length > 0) {
                // Keep UX clean: changing country clears mismatched rows from another country
                onChange([]);
              }
              onCountryChange(val);
            }}
          >
            <SelectTrigger className="h-8 text-xs bg-white">
              <SelectValue placeholder={loadingCountries ? "Loading countries..." : "Choose a country..."} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="NONE" disabled>
                Select Country...
              </SelectItem>
              {filteredCountries.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {isoToFlag(c.iso2)} {c.countryName} ({c.iso2}) &bull; +{c.callingCode} &bull; MCC {c.mcc} (
                  {c.activeOperatorCount} ops)
                </SelectItem>
              ))}
              <SelectItem value="SHARED">
                🌐 Shared International / Non-Geographic (MCC 901)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {countryError && (
          <div className="text-[11px] text-rose-600 flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{countryError}</span>
          </div>
        )}
      </div>

      {/* Step 2: Available Operators for Selected Country */}
      {!selectedCountryId ? (
        <div className="p-4 bg-white border border-dashed border-slate-300 rounded text-center text-xs text-slate-500 space-y-1">
          <Globe className="w-5 h-5 text-slate-400 mx-auto" />
          <p className="font-medium text-slate-700">Select a country above to view ITU-T E.212 assigned operators</p>
          <p className="text-[11px] text-slate-400">
            MCC and MNC codes are automatically populated from the verified Operator Master Database.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-800 uppercase font-mono">
              Step 2: Select Available Operators ({rows.length} selected)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                disabled={loadingOperators || filteredOperators.length === 0}
                className="h-7 text-[11px]"
              >
                <CheckSquare className="w-3 h-3" />
                <span>Select All</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClearSelection}
                disabled={rows.length === 0}
                className="h-7 text-[11px]"
              >
                <Square className="w-3 h-3" />
                <span>Clear</span>
              </Button>
            </div>
          </div>

          {/* Search & MCC Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="relative sm:col-span-2">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search operator name, brand, or MNC..."
                value={operatorSearch}
                onChange={(e) => setOperatorSearch(e.target.value)}
                className="pl-8 h-8 text-xs font-mono bg-white"
              />
            </div>

            <Select value={mccFilter} onValueChange={setMccFilter}>
              <SelectTrigger className="h-8 text-xs font-mono bg-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All MCCs ({availableMccs.join(", ") || "All"})</SelectItem>
                {availableMccs.map((m) => (
                  <SelectItem key={m} value={m}>
                    MCC {m} Only
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loadingOperators ? (
            <div className="p-4 bg-white border border-slate-200 rounded text-center text-xs font-mono text-slate-500 flex items-center justify-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Fetching active operators from master database...</span>
            </div>
          ) : operatorError ? (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700 flex items-center justify-between">
              <span>{operatorError}</span>
              <Button type="button" size="sm" variant="outline" onClick={() => loadOperators(selectedCountryId)}>
                Retry
              </Button>
            </div>
          ) : filteredOperators.length === 0 ? (
            <div className="p-4 bg-white border border-slate-200 rounded text-center text-xs text-slate-500">
              No active assigned operators found for this filter. Reclaimed and historical codes are hidden.
            </div>
          ) : (
            <div className="max-h-44 overflow-y-auto bg-white border border-slate-200 rounded-md">
              <table className="w-full text-left text-[11px] font-mono">
                <thead className="bg-slate-100 text-slate-600 uppercase sticky top-0 border-b border-slate-200">
                  <tr>
                    <th className="py-1.5 px-2 w-8"></th>
                    <th className="py-1.5 px-2 font-sans">Operator</th>
                    <th className="py-1.5 px-2 font-sans">Brand</th>
                    <th className="py-1.5 px-2">MCC</th>
                    <th className="py-1.5 px-2">MNC</th>
                    <th className="py-1.5 px-2">Type</th>
                    <th className="py-1.5 px-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOperators.map((op) => {
                    const isSelected = selectedNetworkIds.has(op.id);
                    return (
                      <tr
                        key={op.id}
                        onClick={() => toggleOperatorSelection(op)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? "bg-blue-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="py-1.5 px-2">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {}}
                            className="rounded border-slate-300 text-blue-600"
                          />
                        </td>
                        <td className="py-1.5 px-2 font-sans font-semibold text-slate-800">{op.operatorName}</td>
                        <td className="py-1.5 px-2 font-sans text-slate-500">{op.brandName || "—"}</td>
                        <td className="py-1.5 px-2 font-bold text-slate-900">{op.mcc}</td>
                        <td className="py-1.5 px-2 font-bold text-blue-700">{op.mnc}</td>
                        <td className="py-1.5 px-2 text-[10px] text-slate-500">{op.networkType}</td>
                        <td className="py-1.5 px-2">
                          <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-bold">
                            {op.assignmentStatus}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Configure Selected Operator Rules */}
      {rows.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-800 uppercase font-mono">
              Step 3: Configure Selected Operator Rules ({rows.length})
            </span>
            <span className="text-[10px] text-slate-500 flex items-center gap-1">
              <Info className="w-3 h-3 text-blue-600" />
              <span>MCC Only matches all operators under that MCC</span>
            </span>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-0.5">
            {rows.map((row, idx) => {
              const err = rowErrors[row.localId];
              return (
                <div
                  key={row.localId}
                  className={`p-2 bg-white border rounded-md space-y-1.5 ${
                    err ? "border-rose-300 bg-rose-50/30" : "border-slate-200"
                  }`}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                    <div className="sm:col-span-4">
                      <div className="text-xs font-semibold text-slate-900 truncate">{row.operatorName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {row.countryName} &bull; MCC: <strong>{row.mcc}</strong> &bull; MNC:{" "}
                        <strong className="text-blue-700">{row.matchMode === "MCC_ONLY" ? "*" : row.mnc}</strong>
                      </div>
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[10px] text-slate-500 mb-0.5">Match Mode</label>
                      <Select
                        value={row.matchMode}
                        onValueChange={(v) =>
                          updateRow(row.localId, { matchMode: v as "EXACT_MCC_MNC" | "MCC_ONLY" })
                        }
                      >
                        <SelectTrigger className="h-7 text-[11px] font-mono">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EXACT_MCC_MNC">Exact MCC + MNC</SelectItem>
                          <SelectItem value="MCC_ONLY">MCC Only (Broader)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[10px] text-slate-500 mb-0.5">Priority</label>
                      <Input
                        type="number"
                        min={1}
                        max={999}
                        value={row.priority}
                        onChange={(e) => updateRow(row.localId, { priority: Number(e.target.value) })}
                        className="h-7 text-xs font-mono"
                      />
                    </div>

                    <div className="sm:col-span-3 flex items-center justify-end gap-1 pt-3 sm:pt-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => updateRow(row.localId, { isActive: !row.isActive })}
                        className={`h-7 px-2 text-[10px] font-mono ${
                          row.isActive ? "text-emerald-700 border-emerald-300 bg-emerald-50" : "text-slate-400"
                        }`}
                      >
                        {row.isActive ? "Enabled" : "Disabled"}
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={idx === 0}
                        onClick={() => moveRowPriority(idx, -1)}
                        className="h-7 w-7 text-slate-400 hover:text-slate-700"
                        title="Move up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        disabled={idx === rows.length - 1}
                        onClick={() => moveRowPriority(idx, 1)}
                        className="h-7 w-7 text-slate-400 hover:text-slate-700"
                        title="Move down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onChange(rows.filter((r) => r.localId !== row.localId))}
                        className="h-7 w-7 text-slate-400 hover:text-rose-600"
                        title="Remove operator"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>

                  {err && (
                    <div className="flex items-center gap-1 text-[10px] text-rose-600 font-medium">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      <span>{err}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
