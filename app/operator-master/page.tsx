"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Globe,
  Search,
  RefreshCw,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Power,
  History,
  ArrowLeft,
  Database,
} from "lucide-react";
import {
  operatorMasterApi,
  OperatorMasterCountry,
  OperatorMasterNetwork,
  OperatorMasterSyncStatus,
  OperatorMasterImportPreview,
} from "@/lib/api-client";
import { isoToFlag } from "@/components/switching/operator-mcc-mnc-rules";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

export default function OperatorMasterPage() {
  const [countries, setCountries] = useState<OperatorMasterCountry[]>([]);
  const [operators, setOperators] = useState<OperatorMasterNetwork[]>([]);
  const [syncStatus, setSyncStatus] = useState<OperatorMasterSyncStatus | null>(null);
  const [loading, setLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [countryId, setCountryId] = useState("ALL");
  const [assignmentStatus, setAssignmentStatus] = useState("ALL");
  const [mccFilter, setMccFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Import / Sync Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [customJson, setCustomJson] = useState("");
  const [previewData, setPreviewData] = useState<OperatorMasterImportPreview | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  const loadCountriesAndSync = useCallback(async () => {
    try {
      const [cRes, sRes] = await Promise.allSettled([
        operatorMasterApi.listCountries(),
        operatorMasterApi.getSyncStatus(),
      ]);
      if (cRes.status === "fulfilled" && cRes.value.success) {
        setCountries(cRes.value.data || []);
      }
      if (sRes.status === "fulfilled" && sRes.value.success) {
        setSyncStatus(sRes.value.data);
      }
    } catch {
      // handled gracefully
    }
  }, []);

  const loadOperators = useCallback(async () => {
    setLoading(true);
    try {
      const res = await operatorMasterApi.searchOperators({
        search: search.trim() || undefined,
        countryId: countryId !== "ALL" ? countryId : undefined,
        mcc: mccFilter.trim() || undefined,
        assignmentStatus: assignmentStatus !== "ALL" ? assignmentStatus : undefined,
        includeInactive: true,
        page,
        limit: 25,
      });
      if (res.success && res.data) {
        setOperators(res.data.items || []);
        setTotalPages(res.data.pagination?.totalPages || 1);
        setTotalItems(res.data.pagination?.total || 0);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load operator master records");
    } finally {
      setLoading(false);
    }
  }, [search, countryId, mccFilter, assignmentStatus, page]);

  useEffect(() => {
    loadCountriesAndSync();
  }, [loadCountriesAndSync]);

  useEffect(() => {
    loadOperators();
  }, [loadOperators]);

  const handleToggleStatus = async (op: OperatorMasterNetwork) => {
    const nextActive = !op.isActive;
    try {
      const res = await operatorMasterApi.toggleOperatorStatus(op.id, nextActive);
      if (res.success) {
        toast.success(`${op.operatorName} (${op.mcc}/${op.mnc}) ${nextActive ? "activated" : "deactivated"}`);
        loadOperators();
        loadCountriesAndSync();
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update operator status (SUPER_ADMIN required)");
    }
  };

  const handlePreviewImport = async () => {
    setIsPreviewing(true);
    setPreviewData(null);
    try {
      let payload: any = {};
      if (customJson.trim()) {
        payload = JSON.parse(customJson);
      }
      const res = await operatorMasterApi.previewImport(payload);
      if (res.success && res.data) {
        setPreviewData(res.data);
        toast.success("Import preview generated!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Invalid JSON or preview failed");
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleApplyImport = async () => {
    setIsApplying(true);
    try {
      let payload: any = {};
      if (customJson.trim()) {
        payload = JSON.parse(customJson);
      }
      const res = await operatorMasterApi.applyImport(payload);
      if (res.success) {
        toast.success("Operator Master Database synchronized successfully!");
        setIsImportModalOpen(false);
        setPreviewData(null);
        setCustomJson("");
        loadCountriesAndSync();
        loadOperators();
      }
    } catch (err: any) {
      toast.error(err?.message || "Import synchronization failed");
    } finally {
      setIsApplying(false);
    }
  };

  const statusBadgeClass = (status: string) => {
    switch (status) {
      case "ASSIGNED":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "RECLAIMED":
      case "RETURNED":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "HISTORICAL":
      case "INACTIVE":
        return "bg-slate-100 text-slate-600 border-slate-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              ITU-T E.212 Operator Master Database
            </h1>
            <span className="text-[10px] font-mono font-bold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded uppercase">
              CENTRAL REFERENCE DATA
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Centrally maintained MCC/MNC assignments, source provenance, and historical assignment tracking
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link href="/routing">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Routing</span>
            </Link>
          </Button>
          <Button
            onClick={() => {
              setPreviewData(null);
              setIsImportModalOpen(true);
            }}
            size="sm"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import / Sync Reference Data</span>
          </Button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 font-mono">
        <Card className="p-3">
          <span className="text-[10px] text-slate-500 uppercase block">Countries</span>
          <strong className="text-lg text-slate-900">{syncStatus?.stats.countryCount ?? countries.length}</strong>
        </Card>
        <Card className="p-3">
          <span className="text-[10px] text-slate-500 uppercase block">Active Operators</span>
          <strong className="text-lg text-emerald-700">{syncStatus?.stats.activeOperators ?? 0}</strong>
        </Card>
        <Card className="p-3">
          <span className="text-[10px] text-slate-500 uppercase block">Reclaimed / Historical</span>
          <strong className="text-lg text-amber-700">{syncStatus?.stats.reclaimedOrHistorical ?? 0}</strong>
        </Card>
        <Card className="p-3">
          <span className="text-[10px] text-slate-500 uppercase block">Shared MCC (901)</span>
          <strong className="text-lg text-blue-700">{syncStatus?.stats.sharedOperators ?? 0}</strong>
        </Card>
        <Card className="p-3">
          <span className="text-[10px] text-slate-500 uppercase block">Last Verified Sync</span>
          <strong className="text-xs text-slate-800 block mt-1">
            {syncStatus?.lastSuccessfulSyncAt
              ? new Date(syncStatus.lastSuccessfulSyncAt).toLocaleString()
              : "Never"}
          </strong>
          <span className="text-[9px] text-slate-400">{syncStatus?.lastSourceVersion || "—"}</span>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-3">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs font-mono">
          <div className="relative sm:col-span-2">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search operator, brand, MCC, MNC..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-8 h-8 text-xs font-mono"
            />
          </div>

          <Select
            value={countryId}
            onValueChange={(v) => {
              setCountryId(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 text-xs font-sans">
              <SelectValue placeholder="All Countries" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Countries</SelectItem>
              {countries.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {isoToFlag(c.iso2)} {c.countryName} ({c.iso2})
                </SelectItem>
              ))}
              <SelectItem value="SHARED">🌐 Shared MCC (901)</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={assignmentStatus}
            onValueChange={(v) => {
              setAssignmentStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger className="h-8 text-xs font-mono">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Assignment Statuses</SelectItem>
              <SelectItem value="OPERATIONAL">OPERATIONAL (Active)</SelectItem>
              <SelectItem value="NOT_OPERATIONAL">NOT_OPERATIONAL</SelectItem>
              <SelectItem value="TESTING">TESTING</SelectItem>
              <SelectItem value="UNKNOWN">UNKNOWN</SelectItem>
              <SelectItem value="ASSIGNED">ASSIGNED</SelectItem>
              <SelectItem value="RECLAIMED">RECLAIMED</SelectItem>
              <SelectItem value="HISTORICAL">HISTORICAL</SelectItem>
              <SelectItem value="INACTIVE">INACTIVE</SelectItem>
              <SelectItem value="RESERVED">RESERVED</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-1.5">
            <Input
              type="text"
              placeholder="MCC (e.g. 470)"
              maxLength={3}
              value={mccFilter}
              onChange={(e) => {
                setMccFilter(e.target.value.replace(/[^0-9]/g, "").slice(0, 3));
                setPage(1);
              }}
              className="h-8 text-xs font-mono"
            />
            <Button onClick={loadOperators} variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Operators Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Country</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Operator & Brand</TableHead>
                <TableHead className="py-2.5 px-3">MCC</TableHead>
                <TableHead className="py-2.5 px-3">MNC</TableHead>
                <TableHead className="py-2.5 px-3">Type</TableHead>
                <TableHead className="py-2.5 px-3">Assignment Status</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Source & Provenance</TableHead>
                <TableHead className="py-2.5 px-3">Last Verified</TableHead>
                <TableHead className="py-2.5 px-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-10 text-center text-slate-500">
                    Loading operator master records...
                  </TableCell>
                </TableRow>
              ) : operators.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-10 text-center text-slate-500">
                    No operator records match your filters.
                  </TableCell>
                </TableRow>
              ) : (
                operators.map((op) => (
                  <TableRow key={op.id} className="hover:bg-slate-50">
                    <TableCell className="py-2.5 px-3 font-sans">
                      {op.country ? (
                        <span>
                          {isoToFlag(op.country.iso2)} {op.country.countryName} ({op.country.iso2})
                        </span>
                      ) : (
                        <span className="text-blue-700 font-medium">🌐 Shared International</span>
                      )}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans">
                      <strong className="text-slate-900 block">{op.operatorName}</strong>
                      {op.brandName && <span className="text-[10px] text-slate-500">{op.brandName}</span>}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-slate-900">{op.mcc}</TableCell>
                    <TableCell className="py-2.5 px-3 font-bold text-blue-700">{op.mnc}</TableCell>
                    <TableCell className="py-2.5 px-3 text-[10px] text-slate-600">{op.networkType}</TableCell>
                    <TableCell className="py-2.5 px-3">
                      <span
                        className={`px-1.5 py-0.5 rounded border text-[10px] font-bold ${statusBadgeClass(
                          op.assignmentStatus
                        )}`}
                      >
                        {op.assignmentStatus}
                      </span>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 font-sans text-[11px]">
                      <span className="text-slate-800 block">{op.sourceName}</span>
                      {op.sourceReference && (
                        <span className="text-[10px] text-slate-400 truncate block max-w-xs">
                          {op.sourceReference}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-[10px] text-slate-500">
                      {op.lastVerifiedAt ? new Date(op.lastVerifiedAt).toLocaleDateString() : "—"}
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleStatus(op)}
                        className={`h-7 w-7 ${
                          op.isActive ? "text-emerald-600 hover:text-rose-600" : "text-slate-400 hover:text-emerald-600"
                        }`}
                        title={op.isActive ? "Deactivate record" : "Activate record"}
                      >
                        <Power className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="p-3 border-t border-slate-200 flex items-center justify-between text-xs font-mono text-slate-500">
          <span>
            Showing page {page} of {totalPages} ({totalItems} total records)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="h-7 text-xs"
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="h-7 text-xs"
            >
              Next
            </Button>
          </div>
        </div>
      </Card>

      {/* Import History */}
      {syncStatus?.history && syncStatus.history.length > 0 && (
        <Card className="p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-700 uppercase">
            <History className="w-4 h-4 text-slate-500" />
            <span>Synchronization & Import History</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] font-mono">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-1.5 px-2">Date</th>
                  <th className="py-1.5 px-2">Source & Version</th>
                  <th className="py-1.5 px-2">Processed</th>
                  <th className="py-1.5 px-2">Added</th>
                  <th className="py-1.5 px-2">Updated</th>
                  <th className="py-1.5 px-2">Reclaimed</th>
                  <th className="py-1.5 px-2">Unchanged</th>
                  <th className="py-1.5 px-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {syncStatus.history.map((log) => (
                  <tr key={log.id}>
                    <td className="py-1.5 px-2 text-slate-600">{new Date(log.createdAt).toLocaleString()}</td>
                    <td className="py-1.5 px-2">
                      <strong>{log.sourceName}</strong> ({log.sourceVersion || "—"})
                    </td>
                    <td className="py-1.5 px-2">{log.totalProcessed}</td>
                    <td className="py-1.5 px-2 text-emerald-700 font-bold">+{log.addedCount}</td>
                    <td className="py-1.5 px-2 text-blue-700">{log.updatedCount}</td>
                    <td className="py-1.5 px-2 text-amber-700">{log.reclaimedCount}</td>
                    <td className="py-1.5 px-2 text-slate-500">{log.unchangedCount}</td>
                    <td className="py-1.5 px-2">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px]">
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Import / Sync Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Synchronize ITU-T E.212 Operator Master Dataset"
        subtitle="Preview changes before applying idempotent upserts. Historical records are never deleted."
        maxWidth="xl"
      >
        <div className="space-y-4 text-xs font-sans">
          <div className="p-3 bg-blue-50 border border-blue-200 rounded text-blue-900 flex items-start gap-2">
            <Database className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <strong>Built-in Reference Dataset Ready:</strong> Leave the JSON field blank to synchronize with the
              platform&apos;s curated ITU-T E.212 reference dataset, or paste a custom JSON import payload below.
            </div>
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1">
              Optional Custom JSON Import Payload (Countries & Operators)
            </label>
            <textarea
              rows={5}
              placeholder='Optional: { "sourceName": "...", "operators": [ { "countryIso2": "BD", "mcc": "470", "mnc": "01", "operatorName": "...", "assignmentStatus": "ASSIGNED" } ] }'
              value={customJson}
              onChange={(e) => setCustomJson(e.target.value)}
              className="w-full p-2 border border-slate-300 rounded font-mono text-[11px] bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handlePreviewImport} disabled={isPreviewing}>
              {isPreviewing ? "Generating Preview..." : "1. Preview Import Changes"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={handleApplyImport}
              disabled={isApplying || !previewData || previewData.errorCount > 0}
            >
              {isApplying ? "Applying Sync..." : "2. Apply Synchronization"}
            </Button>
          </div>

          {previewData && (
            <div className="space-y-2 border-t border-slate-200 pt-3">
              <div className="grid grid-cols-5 gap-2 font-mono text-center">
                <div className="p-2 bg-slate-50 border rounded">
                  <span className="text-[10px] text-slate-500 block">Processed</span>
                  <strong>{previewData.totalProcessed}</strong>
                </div>
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded">
                  <span className="text-[10px] text-emerald-700 block">Added</span>
                  <strong className="text-emerald-800">+{previewData.addedCount}</strong>
                </div>
                <div className="p-2 bg-blue-50 border border-blue-200 rounded">
                  <span className="text-[10px] text-blue-700 block">Updated</span>
                  <strong className="text-blue-800">{previewData.updatedCount}</strong>
                </div>
                <div className="p-2 bg-amber-50 border border-amber-200 rounded">
                  <span className="text-[10px] text-amber-700 block">Reclaimed</span>
                  <strong className="text-amber-800">{previewData.reclaimedCount}</strong>
                </div>
                <div className="p-2 bg-slate-50 border rounded">
                  <span className="text-[10px] text-slate-500 block">Unchanged</span>
                  <strong>{previewData.unchangedCount}</strong>
                </div>
              </div>

              {previewData.errorCount > 0 && (
                <div className="p-2 bg-rose-50 border border-rose-200 rounded text-rose-700 text-[11px] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{previewData.errorCount} validation error(s) detected. Fix before applying.</span>
                </div>
              )}

              {previewData.changesPreview.length === 0 ? (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded text-emerald-800 flex items-center gap-1.5 text-[11px]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Database is already in sync with this reference dataset (0 pending changes).</span>
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto border border-slate-200 rounded font-mono text-[10px]">
                  {previewData.changesPreview.map((ch, idx) => (
                    <div key={idx} className="px-2 py-1 border-b border-slate-100 flex justify-between">
                      <span>
                        <strong className="text-blue-700">[{ch.action}]</strong> {ch.mcc}/{ch.mnc} — {ch.operatorName}
                      </span>
                      <span className="text-slate-500">{ch.assignmentStatus}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
