"use client";

import React, { useEffect, useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import {
  SenderIdRecord,
  SenderIdSelectionPolicyRecord,
  senderIdsApi,
} from "@/lib/api-client";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Globe,
  Layers,
  FileText,
  Sliders,
  History,
  Activity,
  Edit,
  Trash2,
  Power,
  Hash,
  Info,
  Loader2,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface SenderIdDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sender: SenderIdRecord | null;
  policies: SenderIdSelectionPolicyRecord[];
  onEdit: (sender: SenderIdRecord) => void;
  onToggleStatus: (id: string) => void;
  onDelete: (id: string) => void;
}

export function SenderIdDrawer({
  isOpen,
  onClose,
  sender,
  policies,
  onEdit,
  onToggleStatus,
  onDelete,
}: SenderIdDrawerProps) {
  const [fullDetails, setFullDetails] = useState<SenderIdRecord | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sender?.id && isOpen) {
      setLoading(true);
      senderIdsApi
        .getById(sender.id)
        .then((res) => {
          if (res.data) setFullDetails(res.data);
          else setFullDetails(sender);
        })
        .catch(() => setFullDetails(sender))
        .finally(() => setLoading(false));
    } else {
      setFullDetails(null);
    }
  }, [sender, isOpen]);

  if (!sender) return null;
  const current = fullDetails || sender;

  // Linked policies from relations or policy list
  const linkedPolicies = policies.filter((p) =>
    p.members?.some((m) => m.senderIdId === current.id || m.senderId?.senderId === current.senderId)
  );

  const getApprovalBadge = (status: SenderIdRecord["approvalStatus"]) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5" /> Approved
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3.5 h-3.5" /> Pending Review
          </span>
        );
      case "TEST_ONLY":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
            <ShieldCheck className="w-3.5 h-3.5" /> Test Only
          </span>
        );
      case "SUSPENDED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
            <AlertTriangle className="w-3.5 h-3.5" /> Suspended
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <AlertTriangle className="w-3.5 h-3.5" /> Rejected
          </span>
        );
    }
  };

  const getCategoryBadge = (cat: SenderIdRecord["messageCategory"]) => {
    const map: Record<string, string> = {
      OTP: "bg-purple-50 text-purple-700 border-purple-200",
      TRANSACTIONAL: "bg-blue-50 text-blue-700 border-blue-200",
      PROMOTIONAL: "bg-emerald-50 text-emerald-700 border-emerald-200",
      SERVICE: "bg-cyan-50 text-cyan-700 border-cyan-200",
      OTHER: "bg-slate-50 text-slate-700 border-slate-200",
    };
    return (
      <span className={`px-2 py-0.5 rounded text-[11px] font-medium border ${map[cat] || map.OTHER}`}>
        {cat}
      </span>
    );
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Sender ID Details: ${current.senderId}`}
    >
      <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
        {/* Top Header Card */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-base shadow-sm">
              <Hash className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono text-base font-bold text-slate-900 tracking-wide">
                  {current.senderId}
                </h3>
                {getApprovalBadge(current.approvalStatus)}
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide uppercase ${
                    current.operationalStatus === "ACTIVE"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {current.operationalStatus}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 font-sans">
                {current.displayName || current.senderId} • {current.senderType}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onToggleStatus(current.id)}
              className="text-xs h-8"
            >
              <Power className="w-3.5 h-3.5 mr-1" />
              {current.operationalStatus === "ACTIVE" ? "Deactivate" : "Activate"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onEdit(current)}
              className="text-xs h-8"
            >
              <Edit className="w-3.5 h-3.5 mr-1" /> Edit
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDelete(current.id)}
              className="text-xs h-8 bg-rose-600 hover:bg-rose-700"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* 1. GENERAL INFORMATION */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-600" />
            1. General Information
          </div>
          <div className="p-3.5 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px]">Destination Country:</span>
              <span className="font-medium text-slate-800">{current.countryCode || "GLOBAL / Universal"}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Message Category:</span>
              <span className="mt-0.5 block">{getCategoryBadge(current.messageCategory)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Sender Identity Type:</span>
              <span className="font-mono text-slate-800">{current.senderType}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Registered Date:</span>
              <span className="font-mono text-slate-800">{formatDateTime(current.createdAt)}</span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[11px]">Description:</span>
              <p className="text-slate-700 font-sans mt-0.5 leading-relaxed bg-white p-2 rounded border border-slate-100">
                {current.description || "No specific description provided."}
              </p>
            </div>
          </div>
        </div>

        {/* 2. CUSTOMER & POOL ASSIGNMENT */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-blue-600" />
            2. Customer & Pool Assignment
          </div>
          <div className="p-3.5 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px]">Assigned Customers:</span>
              {current.customerAssignments && current.customerAssignments.length > 0 ? (
                <div className="space-y-1 mt-1">
                  {current.customerAssignments.map((a) => (
                    <div key={a.id} className="font-medium text-slate-800">
                      {a.customer?.companyName || a.customer?.displayName || a.customerId} (
                      {a.customer?.customerCode || "CODE"})
                    </div>
                  ))}
                </div>
              ) : (
                <span className="font-medium text-slate-800 mt-1 block">Unassigned (Shared Platform Pool)</span>
              )}
            </div>

            <div>
              <span className="text-slate-500 block text-[11px]">Enrolled Pools:</span>
              {current.groupMemberships && current.groupMemberships.length > 0 ? (
                <div className="flex flex-wrap gap-1 mt-1">
                  {current.groupMemberships.map((g) => (
                    <span
                      key={g.id}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-medium text-[11px]"
                    >
                      <Layers className="w-3 h-3" />
                      {g.group?.name || "Group"}
                    </span>
                  ))}
                </div>
              ) : (
                <span className="text-slate-400 text-[11px] mt-1 block">Standalone / Not Pooled</span>
              )}
            </div>

            <div className="col-span-2">
              <span className="text-slate-500 block text-[11px]">Internal NOC Notes:</span>
              <span className="text-slate-700 italic block mt-0.5">
                {current.internalNotes || "No internal restrictions noted."}
              </span>
            </div>
          </div>
        </div>

        {/* 3. AUTHORIZATION & LEGAL NOC DETAILS */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            3. Authorization & Regulatory Compliance
          </div>
          <div className="p-3.5 grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-500 block text-[11px]">Registration / NOC Reference:</span>
              <span className="font-mono font-semibold text-slate-900">
                {current.registrationReference || "Pending Official Filing"}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Regulatory Status:</span>
              <span className="mt-0.5 block">{getApprovalBadge(current.approvalStatus)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Approval Date:</span>
              <span className="font-mono text-slate-800">
                {current.approvalDate ? formatDateTime(current.approvalDate) : "Pending"}
              </span>
            </div>
            <div>
              <span className="text-slate-500 block text-[11px]">Expiry Date:</span>
              <span className="font-mono text-slate-800">
                {current.expiryDate ? formatDateTime(current.expiryDate) : "Permanent / No Expiry"}
              </span>
            </div>
            <div className="col-span-2">
              <span className="text-slate-500 block text-[11px]">Production Eligibility:</span>
              <span
                className={`inline-flex items-center gap-1 text-[11px] font-semibold mt-0.5 px-2 py-0.5 rounded ${
                  current.isProductionEligible
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-slate-100 text-slate-600 border border-slate-200"
                }`}
              >
                {current.isProductionEligible ? "PRODUCTION ELIGIBLE (LIVE READY)" : "RESTRICTED / STAGING ONLY"}
              </span>
            </div>
          </div>
        </div>

        {/* 4. SUPPLIER COMPATIBILITY */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-blue-600" />
            4. Supplier Compatibility & Reach
          </div>
          <div className="p-3.5 text-xs">
            {current.supplierCompatibilities && current.supplierCompatibilities.length > 0 ? (
              <div className="space-y-2">
                {current.supplierCompatibilities.map((sc) => (
                  <div key={sc.id} className="p-2 bg-slate-50 rounded border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-800">{sc.supplier?.name || "Direct Supplier"}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        Destination: {sc.countryCode || "GLOBAL"}
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {sc.compatibilityStatus}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-500 italic text-[11px]">
                No specific supplier restrictions registered. Compatible with Tier-1 direct aggregator routes.
              </p>
            )}
          </div>
        </div>

        {/* 5. SELECTION & ROTATION POLICIES */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Sliders className="w-3.5 h-3.5 text-blue-600" />
            5. Enrolled Selection & Rotation Policies ({linkedPolicies.length})
          </div>
          <div className="p-3 text-xs">
            {linkedPolicies.length === 0 ? (
              <p className="text-slate-400 italic text-[11px]">
                This identity is not enrolled in any rotation policy. Available for fixed or direct selection.
              </p>
            ) : (
              <div className="space-y-2">
                {linkedPolicies.map((p) => (
                  <div key={p.id} className="p-2.5 bg-white border border-slate-200 rounded flex items-center justify-between">
                    <div>
                      <div className="font-medium text-slate-800">{p.name}</div>
                      <div className="text-[10px] text-slate-400">
                        Strategy: <strong className="text-slate-700">{p.selectionStrategy}</strong> • Status: {p.status}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        p.status === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 6. REAL USAGE STATISTICS */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            6. Usage Statistics
          </div>
          <div className="p-3.5 text-xs text-slate-500">
            {current.usages && current.usages.length > 0 ? (
              <div className="space-y-1">
                {current.usages.map((u) => (
                  <div key={u.id} className="flex justify-between p-2 bg-slate-50 rounded border text-xs">
                    <span>{formatDateTime(u.usageDate)}</span>
                    <span className="font-mono text-slate-700">
                      {u.submittedCount} submitted • {u.deliveredCount} delivered
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-2.5 bg-slate-50 rounded border border-slate-200 text-slate-600 text-xs">
                No platform traffic recorded yet for this identity. Awaiting live CDR dispatch.
              </div>
            )}
          </div>
        </div>

        {/* 7. REAL AUDIT HISTORY */}
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100/70 px-3.5 py-2 border-b border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5">
            <History className="w-3.5 h-3.5 text-blue-600" />
            7. Activity Audit History ({current.auditLogs?.length || 0})
          </div>
          <div className="p-3 text-xs max-h-48 overflow-y-auto">
            {!current.auditLogs || current.auditLogs.length === 0 ? (
              <p className="text-slate-400 italic text-[11px]">No activity logged yet.</p>
            ) : (
              <div className="space-y-2">
                {current.auditLogs.map((log) => (
                  <div key={log.id} className="p-2 bg-slate-50 rounded border border-slate-200 flex items-start justify-between text-[11px]">
                    <div>
                      <span className="font-semibold text-slate-800 uppercase tracking-wider text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 mr-1.5">
                        {log.action}
                      </span>
                      <span className="text-slate-700 font-sans">by {log.performedBy}</span>
                    </div>
                    <span className="text-slate-400 font-mono text-[10px] shrink-0 ml-2">
                      {formatDateTime(log.createdAt)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end pt-2 border-t border-slate-200">
          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
