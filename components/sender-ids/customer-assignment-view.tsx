"use client";

import React, { useState } from "react";
import {
  SenderIdRecord,
  SenderIdGroupRecord,
  SenderIdSelectionPolicyRecord,
  CustomerRecord,
  senderIdsApi,
} from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Building2,
  CheckCircle2,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

interface CustomerAssignmentViewProps {
  customers: CustomerRecord[];
  senderIds: SenderIdRecord[];
  groups: SenderIdGroupRecord[];
  policies: SenderIdSelectionPolicyRecord[];
  onRefresh: () => void;
  onViewSender: (sender: SenderIdRecord) => void;
}

export function CustomerAssignmentView({
  customers,
  senderIds,
  groups,
  policies,
  onRefresh,
  onViewSender,
}: CustomerAssignmentViewProps) {
  // Quick Assign Modal
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  const openAssignModal = (customer: CustomerRecord) => {
    setSelectedCustomer(customer);
    setIsAssignModalOpen(true);
  };

  const handleAssignSenderToCustomer = async (senderIdRecordId: string) => {
    if (!selectedCustomer) return;
    try {
      await senderIdsApi.assignCustomer(senderIdRecordId, selectedCustomer.id, "ACTIVE");
      toast.success("Assigned sender ID to customer");
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to assign sender ID");
    }
  };

  const handleUnassignSender = async (senderIdRecordId: string) => {
    if (!selectedCustomer) return;
    try {
      await senderIdsApi.removeCustomer(senderIdRecordId, selectedCustomer.id);
      toast.success("Unassigned sender ID from customer");
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to unassign sender ID");
    }
  };

  // Helper to get dedicated senders assigned to a customer
  const getCustomerAssignedSenders = (customerId: string) => {
    return senderIds.filter((s) =>
      s.customerAssignments?.some((ca) => ca.customerId === customerId)
    );
  };

  // Helper to get unassigned platform senders
  const getUnassignedSenders = () => {
    return senderIds.filter(
      (s) => !s.customerAssignments || s.customerAssignments.length === 0
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-600" />
          Customer & Reseller Sender ID Matrix
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Review and provision dedicated authorized sender identities, pools, and rotation policies for specific wholesale downstream clients.
        </p>
      </div>

      {/* Customer Matrix Table */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50 border-b border-slate-200">
              <TableRow>
                <TableHead className="text-xs font-semibold text-slate-700">Customer Name & Code</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Country / Status</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Assigned Sender IDs</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Assigned Pools</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Active IDs</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700">Active Policy</TableHead>
                <TableHead className="text-xs font-semibold text-slate-700 text-right pr-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-32 text-center text-xs text-slate-400">
                    No customer accounts loaded from server.
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((c) => {
                  const assignedSenders = getCustomerAssignedSenders(c.id);
                  const activeCount = assignedSenders.filter(
                    (s) => s.operationalStatus === "ACTIVE" && s.approvalStatus === "APPROVED"
                  ).length;
                  const assignedGroupList = groups.filter((g) => g.customerId === c.id);
                  const activePolicy = policies.find((p) => p.customerId === c.id && p.status === "ACTIVE");

                  return (
                    <TableRow key={c.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Customer Name */}
                      <TableCell className="text-xs">
                        <div className="font-semibold text-slate-900">
                          {c.companyName || c.displayName}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400">
                          Code: {c.customerCode || "N/A"}
                        </div>
                      </TableCell>

                      {/* Country */}
                      <TableCell className="text-xs">
                        <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                          {c.country || "GLOBAL"}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5 uppercase">
                          {c.accountStatus || "ACTIVE"}
                        </span>
                      </TableCell>

                      {/* Assigned Senders */}
                      <TableCell className="text-xs max-w-[240px]">
                        {assignedSenders.length === 0 ? (
                          <span className="text-slate-400 text-[11px] italic">
                            Default: Shared Platform Pool
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {assignedSenders.map((s) => (
                              <button
                                key={s.id}
                                onClick={() => onViewSender(s)}
                                className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-blue-50 text-blue-700 border border-blue-200 hover:underline"
                                title={`Click to view ${s.senderId}`}
                              >
                                {s.senderId}
                              </button>
                            ))}
                          </div>
                        )}
                      </TableCell>

                      {/* Assigned Groups */}
                      <TableCell className="text-xs">
                        {assignedGroupList.length === 0 ? (
                          <span className="text-slate-400 text-[11px]">—</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {assignedGroupList.map((g) => (
                              <span
                                key={g.id}
                                className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 text-slate-700 border border-slate-200"
                              >
                                {g.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </TableCell>

                      {/* Active Count */}
                      <TableCell className="text-xs">
                        <span className="font-bold text-slate-900">{activeCount}</span>
                        <span className="text-slate-400 text-[10px]"> / {assignedSenders.length} active</span>
                      </TableCell>

                      {/* Active Policy */}
                      <TableCell className="text-xs">
                        {activePolicy ? (
                          <div className="flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>{activePolicy.selectionStrategy}</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Fixed / Shared</span>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell className="text-xs text-right pr-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openAssignModal(c)}
                          className="h-7 text-xs text-blue-600 hover:text-blue-700"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Provision IDs
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* QUICK PROVISION DIALOG */}
      {selectedCustomer && (() => {
        const dedicatedSenders = getCustomerAssignedSenders(selectedCustomer.id);
        const unassignedSenders = getUnassignedSenders();

        return (
          <Modal
            isOpen={isAssignModalOpen}
            onClose={() => setIsAssignModalOpen(false)}
            title={`Provision Sender IDs: ${selectedCustomer.companyName || selectedCustomer.displayName}`}
          >
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Assign or revoke dedicated authorized sender identities for{" "}
                <strong className="text-slate-800">
                  {selectedCustomer.companyName || selectedCustomer.displayName}
                </strong>.
              </p>

              {/* Currently assigned to this customer */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Dedicated Assigned Identities ({dedicatedSenders.length})
                </h4>
                <div className="border border-slate-200 rounded-lg max-h-44 overflow-y-auto divide-y divide-slate-100">
                  {dedicatedSenders.length === 0 ? (
                    <p className="p-3 text-xs text-slate-400 italic">No dedicated sender IDs assigned yet.</p>
                  ) : (
                    dedicatedSenders.map((item) => (
                      <div key={item.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50">
                        <div>
                          <span className="font-mono font-bold text-slate-900">{item.senderId}</span>
                          <span className="text-slate-500 ml-2">({item.displayName || item.senderType})</span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUnassignSender(item.id)}
                          className="h-7 text-[11px] text-rose-600 hover:text-rose-700"
                        >
                          Unassign
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Unassigned identities available in platform pool */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Available Platform Identities to Assign ({unassignedSenders.length})
                </h4>
                <div className="border border-slate-200 rounded-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {unassignedSenders.length === 0 ? (
                    <p className="p-3 text-xs text-slate-400 italic">No unassigned sender IDs currently in platform pool.</p>
                  ) : (
                    unassignedSenders.map((item) => (
                      <div key={item.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50">
                        <div>
                          <span className="font-mono font-bold text-slate-900">{item.senderId}</span>
                          <span className="text-slate-500 ml-2">
                            ({item.countryCode || "GLOBAL"} • {item.messageCategory})
                          </span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAssignSenderToCustomer(item.id)}
                          className="h-7 text-[11px] text-blue-600 hover:text-blue-700"
                        >
                          Assign to Customer
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-200">
                <Button variant="outline" size="sm" onClick={() => setIsAssignModalOpen(false)} className="text-xs">
                  Close
                </Button>
              </div>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}
