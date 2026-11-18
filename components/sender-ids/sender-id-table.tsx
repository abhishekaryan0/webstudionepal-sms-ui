"use client";

import React, { useState, useMemo } from "react";
import {
  SenderIdRecord,
  SenderIdGroupRecord,
  SenderMessageCategory,
  SenderApprovalStatus,
  CustomerRecord,
} from "@/lib/api-client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Power,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  Building2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface SenderIdTableProps {
  senderIds: SenderIdRecord[];
  groups: SenderIdGroupRecord[];
  customers: CustomerRecord[];
  onViewDetails: (item: SenderIdRecord) => void;
  onEdit: (item: SenderIdRecord) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
  onQuickAssignCustomer: (item: SenderIdRecord) => void;
  onQuickMoveGroup: (item: SenderIdRecord) => void;
  onCreateNew: () => void;
}

export function SenderIdTable({
  senderIds,
  groups,
  customers,
  onViewDetails,
  onEdit,
  onToggleStatus,
  onDelete,
  onQuickAssignCustomer,
  onQuickMoveGroup,
  onCreateNew,
}: SenderIdTableProps) {
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [countryFilter, setCountryFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [approvalFilter, setApprovalFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [customerFilter, setCustomerFilter] = useState("ALL");

  // Sorting
  const [sortField, setSortField] = useState<keyof SenderIdRecord>("senderId");
  const [sortAsc, setSortAsc] = useState(true);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filtered & Sorted Data
  const filteredData = useMemo(() => {
    return senderIds.filter((item) => {
      // Search term
      if (searchTerm.trim()) {
        const query = searchTerm.toLowerCase();
        const matches =
          item.senderId.toLowerCase().includes(query) ||
          (item.displayName && item.displayName.toLowerCase().includes(query)) ||
          (item.countryCode && item.countryCode.toLowerCase().includes(query)) ||
          (item.registrationReference && item.registrationReference.toLowerCase().includes(query));
        if (!matches) return false;
      }

      // Country filter
      if (countryFilter !== "ALL" && (item.countryCode || "GLOBAL") !== countryFilter) return false;

      // Category filter
      if (categoryFilter !== "ALL" && item.messageCategory !== categoryFilter) return false;

      // Approval filter
      if (approvalFilter !== "ALL" && item.approvalStatus !== approvalFilter) return false;

      // Account status filter
      if (statusFilter !== "ALL" && item.operationalStatus !== statusFilter) return false;

      // Group filter
      if (groupFilter !== "ALL") {
        const inGroup = item.groupMemberships?.some((g) => g.groupId === groupFilter);
        if (groupFilter === "UNASSIGNED" && inGroup) return false;
        if (groupFilter !== "UNASSIGNED" && !inGroup) return false;
      }

      // Customer filter
      if (customerFilter !== "ALL") {
        const inCustomer = item.customerAssignments?.some((a) => a.customerId === customerFilter);
        if (customerFilter === "UNASSIGNED" && inCustomer) return false;
        if (customerFilter !== "UNASSIGNED" && !inCustomer) return false;
      }

      return true;
    });
  }, [senderIds, searchTerm, countryFilter, categoryFilter, approvalFilter, statusFilter, groupFilter, customerFilter]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      let aVal = a[sortField] || "";
      let bVal = b[sortField] || "";
      if (typeof aVal === "string") aVal = aVal.toLowerCase();
      if (typeof bVal === "string") bVal = bVal.toLowerCase();
      if (aVal < bVal) return sortAsc ? -1 : 1;
      if (aVal > bVal) return sortAsc ? 1 : -1;
      return 0;
    });
  }, [filteredData, sortField, sortAsc]);

  // Paginated slice
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, currentPage, pageSize]);

  const handleSort = (field: keyof SenderIdRecord) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const resetFilters = () => {
    setSearchTerm("");
    setCountryFilter("ALL");
    setCategoryFilter("ALL");
    setApprovalFilter("ALL");
    setStatusFilter("ALL");
    setGroupFilter("ALL");
    setCustomerFilter("ALL");
    setCurrentPage(1);
  };

  const getApprovalBadge = (status: SenderApprovalStatus) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Approved
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3 text-amber-600" /> Pending
          </span>
        );
      case "TEST_ONLY":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <ShieldCheck className="w-3 h-3 text-purple-600" /> Test Only
          </span>
        );
      case "SUSPENDED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-300">
            <AlertTriangle className="w-3 h-3 text-slate-500" /> Suspended
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle className="w-3 h-3 text-rose-600" /> Rejected
          </span>
        );
    }
  };

  const getCategoryBadge = (cat: SenderMessageCategory) => {
    const map: Record<string, string> = {
      OTP: "bg-purple-50 text-purple-700 border-purple-200",
      TRANSACTIONAL: "bg-blue-50 text-blue-700 border-blue-200",
      PROMOTIONAL: "bg-emerald-50 text-emerald-700 border-emerald-200",
      SERVICE: "bg-cyan-50 text-cyan-700 border-cyan-200",
      OTHER: "bg-slate-50 text-slate-700 border-slate-200",
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${map[cat] || map.OTHER}`}>
        {cat}
      </span>
    );
  };

  return (
    <div className="space-y-3.5">
      {/* Top Filter and Search Bar */}
      <div className="p-3 bg-white border border-slate-200 rounded-lg shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Search */}
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search sender ID, brand, country, reference..."
              className="pl-9 text-xs h-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={resetFilters}
              className="text-xs text-slate-600 h-9"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1 text-slate-500" /> Reset
            </Button>

            <Button
              size="sm"
              onClick={onCreateNew}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium h-9"
            >
              <Plus className="w-3.5 h-3.5 mr-1" /> Add Sender ID
            </Button>
          </div>
        </div>

        {/* Filter Dropdowns Grid */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 pt-2 border-t border-slate-100 text-xs">
          {/* Country */}
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Country</label>
            <Select value={countryFilter} onValueChange={(v) => { setCountryFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Countries" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Countries</SelectItem>
                <SelectItem value="GLOBAL">Global / Universal</SelectItem>
                <SelectItem value="BD">Bangladesh (+880)</SelectItem>
                <SelectItem value="NP">Nepal (+977)</SelectItem>
                <SelectItem value="IN">India (+91)</SelectItem>
                <SelectItem value="SG">Singapore (+65)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Category</label>
            <Select value={categoryFilter} onValueChange={(v) => { setCategoryFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                <SelectItem value="OTP">OTP / 2FA</SelectItem>
                <SelectItem value="TRANSACTIONAL">Transactional</SelectItem>
                <SelectItem value="PROMOTIONAL">Promotional</SelectItem>
                <SelectItem value="SERVICE">Service Alerts</SelectItem>
                <SelectItem value="OTHER">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Approval */}
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Approval Status</label>
            <Select value={approvalFilter} onValueChange={(v) => { setApprovalFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Approvals" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="APPROVED">Approved</SelectItem>
                <SelectItem value="PENDING">Pending Review</SelectItem>
                <SelectItem value="TEST_ONLY">Test Only</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Account Status */}
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Operational Status</label>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All States" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All States</SelectItem>
                <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                <SelectItem value="INACTIVE">INACTIVE</SelectItem>
                <SelectItem value="SUSPENDED">SUSPENDED</SelectItem>
                <SelectItem value="ARCHIVED">ARCHIVED</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Sender Group */}
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Sender Pool</label>
            <Select value={groupFilter} onValueChange={(v) => { setGroupFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Pools" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Pools</SelectItem>
                <SelectItem value="UNASSIGNED">Unassigned Only</SelectItem>
                {groups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Customer */}
          <div>
            <label className="text-[10px] text-slate-400 uppercase font-semibold block mb-0.5">Customer</label>
            <Select value={customerFilter} onValueChange={(v) => { setCustomerFilter(v); setCurrentPage(1); }}>
              <SelectTrigger className="h-8 text-xs">
                <SelectValue placeholder="All Customers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Customers</SelectItem>
                <SelectItem value="UNASSIGNED">Platform Pool (Unassigned)</SelectItem>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.companyName || c.displayName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 border-b border-slate-200">
              <TableRow>
                <TableHead
                  onClick={() => handleSort("senderId")}
                  className="text-xs font-semibold text-slate-700 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-1">
                    Sender ID <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Display Name / Description</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Customer Allocation</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Country</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Category</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Sender Pool</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Supplier Route</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Approval</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Status</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Registered</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700 text-right pr-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={11} className="h-44 text-center">
                    <div className="flex flex-col items-center justify-center text-slate-400">
                      <Layers className="w-8 h-8 mb-2 text-slate-300" />
                      <p className="text-sm font-medium text-slate-600">No sender IDs match your filters</p>
                      <p className="text-xs text-slate-400 mt-1">Try resetting filters or registering a new authorized sender ID.</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={resetFilters}
                        className="mt-3 text-xs"
                      >
                        Reset All Filters
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedData.map((item) => {
                  const assignedCustomer = item.customerAssignments?.[0]?.customer;
                  const groupName = item.groupMemberships?.[0]?.group?.name;
                  const supplierName = item.supplierCompatibilities?.[0]?.supplier?.name;

                  return (
                    <TableRow key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Sender ID */}
                      <TableCell className="font-mono text-xs font-bold text-slate-900">
                        <div className="flex flex-col">
                          <span className="tracking-wider">{item.senderId}</span>
                          <span className="text-[10px] text-slate-400 font-sans font-normal uppercase">
                            {item.senderType}
                          </span>
                        </div>
                      </TableCell>

                      {/* Display Name */}
                      <TableCell className="text-xs text-slate-700 max-w-[180px]">
                        <div className="font-medium text-slate-800 truncate">{item.displayName || item.senderId}</div>
                        <div className="text-[11px] text-slate-400 truncate">{item.description || "—"}</div>
                      </TableCell>

                      {/* Customer */}
                      <TableCell className="text-xs text-slate-700">
                        <div className="font-medium text-slate-800">
                          {assignedCustomer ? (assignedCustomer.companyName || assignedCustomer.displayName) : "Platform Pool"}
                        </div>
                        {assignedCustomer?.customerCode && (
                          <div className="text-[10px] font-mono text-slate-400">Code: {assignedCustomer.customerCode}</div>
                        )}
                      </TableCell>

                      {/* Country */}
                      <TableCell className="text-xs">
                        <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {item.countryCode || "GLOBAL"}
                        </span>
                      </TableCell>

                      {/* Category */}
                      <TableCell className="text-xs">
                        {getCategoryBadge(item.messageCategory)}
                      </TableCell>

                      {/* Group */}
                      <TableCell className="text-xs">
                        {groupName ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
                            <Layers className="w-2.5 h-2.5" />
                            {groupName}
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Unassigned</span>
                        )}
                      </TableCell>

                      {/* Supplier */}
                      <TableCell className="text-xs text-slate-600">
                        <div className="text-slate-700 font-medium truncate max-w-[140px]">
                          {supplierName || "Direct Carrier"}
                        </div>
                        <span className="text-[10px] text-slate-400 block">
                          {item.supplierCompatibilities?.[0]?.compatibilityStatus || "VERIFIED"}
                        </span>
                      </TableCell>

                      {/* Approval */}
                      <TableCell className="text-xs">
                        {getApprovalBadge(item.approvalStatus)}
                      </TableCell>

                      {/* Account Status */}
                      <TableCell className="text-xs">
                        <button
                          onClick={() => onToggleStatus(item.id)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase transition-colors ${
                            item.operationalStatus === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                          }`}
                          title="Click to toggle status"
                        >
                          <Power className="w-2.5 h-2.5" />
                          {item.operationalStatus}
                        </button>
                      </TableCell>

                      {/* Registered Date */}
                      <TableCell className="text-xs text-slate-500 font-mono text-[11px]">
                        {formatDateTime(item.createdAt)}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-xs text-right pr-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onViewDetails(item)}
                            className="h-7 w-7 p-0 text-slate-600 hover:text-slate-900"
                            title="View Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(item)}
                            className="h-7 w-7 p-0 text-slate-600 hover:text-blue-600"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onQuickAssignCustomer(item)}
                            className="h-7 w-7 p-0 text-slate-600 hover:text-indigo-600"
                            title="Assign Customer"
                          >
                            <Building2 className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDelete(item.id)}
                            className="h-7 w-7 p-0 text-slate-400 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span>
              Showing {sortedData.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{" "}
              {Math.min(currentPage * pageSize, sortedData.length)} of {sortedData.length} sender IDs
            </span>
            <div className="flex items-center gap-1 ml-3">
              <span className="text-[11px] text-slate-400">Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="text-xs bg-white border border-slate-200 rounded px-1.5 py-0.5 text-slate-700"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="h-7 px-2 text-xs"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <span className="px-2 text-xs font-medium text-slate-700">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="h-7 px-2 text-xs"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
