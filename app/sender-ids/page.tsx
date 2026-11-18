"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  senderIdsApi,
  senderIdGroupsApi,
  senderIdPoliciesApi,
  customersApi,
  suppliersApi,
  SenderIdRecord,
  SenderIdGroupRecord,
  SenderIdSelectionPolicyRecord,
  SenderIdSummary,
  CustomerRecord,
  SupplierRecord,
} from "@/lib/api-client";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { toast } from "sonner";
import {
  Hash,
  CheckCircle2,
  Clock,
  Layers,
  Building2,
  Sliders,
  RefreshCw,
  Plus,
  AlertTriangle,
  Loader2,
  Database,
} from "lucide-react";

import { SenderIdTable } from "@/components/sender-ids/sender-id-table";
import { SenderIdModal } from "@/components/sender-ids/sender-id-modal";
import { SenderIdDrawer } from "@/components/sender-ids/sender-id-drawer";
import { SenderGroupsView } from "@/components/sender-ids/sender-groups-view";
import { SenderRotationPolicyView } from "@/components/sender-ids/sender-rotation-policy-view";
import { CustomerAssignmentView } from "@/components/sender-ids/customer-assignment-view";
import { DeleteConfirmDialog } from "@/components/sender-ids/delete-confirm-dialog";

export default function SenderIdsPage() {
  const [activeTab, setActiveTab] = useState<"table" | "groups" | "policies" | "customers">("table");

  // Core Data
  const [senderIds, setSenderIds] = useState<SenderIdRecord[]>([]);
  const [groups, setGroups] = useState<SenderIdGroupRecord[]>([]);
  const [policies, setPolicies] = useState<SenderIdSelectionPolicyRecord[]>([]);
  const [summary, setSummary] = useState<SenderIdSummary | null>(null);

  // Remote Integration Data (Customers & Suppliers)
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modals & Drawers
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSender, setEditingSender] = useState<SenderIdRecord | null>(null);
  const [drawerSender, setDrawerSender] = useState<SenderIdRecord | null>(null);
  const [senderToDelete, setSenderToDelete] = useState<string | null>(null);

  // Quick Move Group Modal
  const [quickMoveSender, setQuickMoveSender] = useState<SenderIdRecord | null>(null);
  const [selectedQuickGroupId, setSelectedQuickGroupId] = useState<string>("NONE");

  // Quick Assign Customer Modal
  const [quickAssignSender, setQuickAssignSender] = useState<SenderIdRecord | null>(null);
  const [selectedQuickCustomerId, setSelectedQuickCustomerId] = useState<string>("NONE");

  // Load all live data from backend APIs
  const reloadData = useCallback(async () => {
    try {
      setRefreshing(true);
      const [listRes, sumRes, groupRes, polRes, custRes, supRes] = await Promise.all([
        senderIdsApi.list({ limit: 100 }),
        senderIdsApi.getSummary().catch(() => ({ data: null })),
        senderIdGroupsApi.list().catch(() => ({ data: [] })),
        senderIdPoliciesApi.list().catch(() => ({ data: [] })),
        customersApi.list({ limit: 100 }).catch(() => ({ data: [] })),
        suppliersApi.list({ limit: 100 }).catch(() => ({ data: [] })),
      ]);

      if (listRes.data) {
        const raw = listRes.data as any;
        const items: SenderIdRecord[] = raw.items || (Array.isArray(raw) ? raw : []);
        setSenderIds(items);
      }

      if (sumRes?.data) {
        setSummary(sumRes.data);
      }

      if (groupRes?.data) {
        const rawG = groupRes.data as any;
        const gItems: SenderIdGroupRecord[] = rawG.items || (Array.isArray(rawG) ? rawG : []);
        setGroups(gItems);
      }

      if (polRes?.data) {
        const rawP = polRes.data as any;
        const pItems: SenderIdSelectionPolicyRecord[] = rawP.items || (Array.isArray(rawP) ? rawP : []);
        setPolicies(pItems);
      }

      if (custRes?.data) {
        const rawC = custRes.data as any;
        const custList: CustomerRecord[] =
          rawC.items || rawC.customers || (Array.isArray(rawC) ? rawC : []);
        setCustomers(custList);
      }

      if (supRes?.data) {
        const rawS = supRes.data as any;
        const supList: SupplierRecord[] =
          rawS.items || rawS.suppliers || (Array.isArray(rawS) ? rawS : []);
        setSuppliers(supList);
      }
    } catch (err: any) {
      console.error("Failed to load sender IDs:", err);
      toast.error(err?.message || "Failed to load sender IDs from server");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    reloadData();
  }, [reloadData]);

  // Dynamic Dashboard Metrics (computed strictly from backend summary or live data)
  const metrics = useMemo(() => {
    if (summary) {
      return {
        total: summary.totalSenderIds,
        active: summary.activeSenderIds,
        inactive: summary.inactiveSenderIds,
        pendingApproval: summary.pendingApprovalSenderIds,
        totalGroups: summary.totalGroups,
        assignedCustomersCount: summary.assignedCustomersCount,
      };
    }
    const total = senderIds.length;
    const active = senderIds.filter((s) => s.operationalStatus === "ACTIVE").length;
    const inactive = senderIds.filter((s) => s.operationalStatus === "INACTIVE").length;
    const pendingApproval = senderIds.filter((s) => s.approvalStatus === "PENDING").length;
    const totalGroups = groups.length;
    const customerIdSet = new Set(
      senderIds
        .flatMap((s) => s.customerAssignments?.map((ca) => ca.customerId) || [])
        .filter(Boolean)
    );
    const assignedCustomersCount = customerIdSet.size;

    return {
      total,
      active,
      inactive,
      pendingApproval,
      totalGroups,
      assignedCustomersCount,
    };
  }, [summary, senderIds, groups]);

  // Handlers
  const handleCreateNew = () => {
    setEditingSender(null);
    setIsModalOpen(true);
  };

  const handleEdit = (item: SenderIdRecord) => {
    setEditingSender(item);
    setIsModalOpen(true);
  };

  const handleSaveSender = async (record: any) => {
    try {
      if (editingSender?.id) {
        await senderIdsApi.update(editingSender.id, record);
        toast.success(`Updated sender ID ${record.senderId}`);
      } else {
        await senderIdsApi.create(record);
        toast.success(`Registered sender ID ${record.senderId}`);
      }
      setIsModalOpen(false);
      reloadData();
      if (drawerSender && editingSender && drawerSender.id === editingSender.id) {
        const refreshed = await senderIdsApi.getById(editingSender.id);
        if (refreshed.data) setDrawerSender(refreshed.data);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to save sender ID");
    }
  };

  const handleToggleStatus = async (id: string) => {
    try {
      const target = senderIds.find((s) => s.id === id);
      const nextStatus = target?.operationalStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await senderIdsApi.updateStatus(id, { operationalStatus: nextStatus });
      toast.success(`Sender ID operational status changed to ${nextStatus}`);
      reloadData();
      if (drawerSender && drawerSender.id === id) {
        const refreshed = await senderIdsApi.getById(id);
        if (refreshed.data) setDrawerSender(refreshed.data);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to toggle status");
    }
  };

  const handleDeleteConfirm = async () => {
    if (!senderToDelete) return;
    try {
      await senderIdsApi.delete(senderToDelete);
      toast.success("Sender ID removed from registry");
      setSenderToDelete(null);
      if (drawerSender && drawerSender.id === senderToDelete) {
        setDrawerSender(null);
      }
      reloadData();
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete sender ID");
    }
  };

  // Quick Move Group
  const handleQuickMoveGroupSave = async () => {
    if (!quickMoveSender) return;
    try {
      const currentMembership = quickMoveSender.groupMemberships?.[0];
      if (currentMembership) {
        await senderIdGroupsApi.removeMember(currentMembership.groupId, quickMoveSender.id);
      }
      if (selectedQuickGroupId !== "NONE") {
        await senderIdGroupsApi.addMember(selectedQuickGroupId, quickMoveSender.id);
      }
      toast.success(`Updated group for ${quickMoveSender.senderId}`);
      setQuickMoveSender(null);
      reloadData();
    } catch (err: any) {
      toast.error(err?.message || "Failed to move group");
    }
  };

  // Quick Assign Customer
  const handleQuickAssignCustomerSave = async () => {
    if (!quickAssignSender) return;
    try {
      if (selectedQuickCustomerId === "NONE") {
        if (quickAssignSender.customerAssignments && quickAssignSender.customerAssignments.length > 0) {
          for (const ca of quickAssignSender.customerAssignments) {
            await senderIdsApi.removeCustomer(quickAssignSender.id, ca.customerId);
          }
        }
        toast.success(`Unassigned ${quickAssignSender.senderId} to platform pool`);
      } else {
        await senderIdsApi.assignCustomer(quickAssignSender.id, selectedQuickCustomerId, "ACTIVE");
        toast.success(`Assigned ${quickAssignSender.senderId} to customer`);
      }
      setQuickAssignSender(null);
      reloadData();
    } catch (err: any) {
      toast.error(err?.message || "Failed to assign customer");
    }
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Page Title & Top Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 font-sans">
              Sender ID Management
            </h1>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800">
              SWITCHING NOC
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1 font-sans">
            Centralized provisioning, pooling, regulatory authorization, and rotation policies for downstream customer and reseller sender identities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={reloadData}
            disabled={refreshing}
            className="text-xs text-slate-600 h-9"
          >
            {refreshing ? (
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
            )}
            Refresh
          </Button>

          <Button
            size="sm"
            onClick={handleCreateNew}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium h-9"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Sender ID
          </Button>
        </div>
      </div>

      {/* Database Connection Status Banner */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="font-semibold text-slate-800">
            Database-Backed Production Core:
          </span>
          <span className="text-slate-500 hidden sm:inline">
            Sender identities, functional pools, and selection policies are persisted in AWS RDS PostgreSQL and executed by RevoxTelecom&apos;s switching core.
          </span>
        </div>
        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white border border-slate-200 text-emerald-700 font-bold shrink-0 flex items-center gap-1">
          <Database className="w-3 h-3 text-emerald-600" />
          POSTGRESQL LIVE
        </span>
      </div>

      {/* 4. Sender ID Dashboard Summary Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard
          title="Total Sender IDs"
          value={metrics.total}
          icon={Hash}
          subtitle="Registered identities"
          highlightColor="blue"
        />
        <StatCard
          title="Active Identities"
          value={metrics.active}
          icon={CheckCircle2}
          subtitle="Operational in core"
          highlightColor="emerald"
        />
        <StatCard
          title="Inactive Identities"
          value={metrics.inactive}
          icon={Clock}
          subtitle="Temporarily disabled"
          highlightColor="amber"
        />
        <StatCard
          title="Pending Approval"
          value={metrics.pendingApproval}
          icon={AlertTriangle}
          subtitle="Regulatory review"
          highlightColor="rose"
        />
        <StatCard
          title="Sender Pools / Groups"
          value={metrics.totalGroups}
          icon={Layers}
          subtitle="Active rotation pools"
          highlightColor="purple"
        />
        <StatCard
          title="Assigned Customers"
          value={metrics.assignedCustomersCount}
          icon={Building2}
          subtitle="Dedicated accounts"
          highlightColor="cyan"
        />
      </div>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-200 flex gap-2">
        <button
          onClick={() => setActiveTab("table")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "table"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          Sender ID Registry ({senderIds.length})
        </button>

        <button
          onClick={() => setActiveTab("groups")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "groups"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Sender Pools & Groups ({groups.length})
        </button>

        <button
          onClick={() => setActiveTab("policies")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "policies"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          Selection & Rotation Policy ({policies.length})
        </button>

        <button
          onClick={() => setActiveTab("customers")}
          className={`pb-2.5 px-3 text-xs font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
            activeTab === "customers"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Customer & Reseller Matrix ({customers.length})
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "table" && (
        <SenderIdTable
          senderIds={senderIds}
          groups={groups}
          customers={customers}
          onViewDetails={(item) => setDrawerSender(item)}
          onEdit={handleEdit}
          onToggleStatus={handleToggleStatus}
          onDelete={(id) => setSenderToDelete(id)}
          onQuickAssignCustomer={(item) => {
            setQuickAssignSender(item);
            const custId = item.customerAssignments?.[0]?.customerId || "NONE";
            setSelectedQuickCustomerId(custId);
          }}
          onQuickMoveGroup={(item) => {
            setQuickMoveSender(item);
            const grpId = item.groupMemberships?.[0]?.groupId || "NONE";
            setSelectedQuickGroupId(grpId);
          }}
          onCreateNew={handleCreateNew}
        />
      )}

      {activeTab === "groups" && (
        <SenderGroupsView
          groups={groups}
          senderIds={senderIds}
          customers={customers}
          onRefresh={reloadData}
          onViewSender={(s) => setDrawerSender(s)}
        />
      )}

      {activeTab === "policies" && (
        <SenderRotationPolicyView
          policies={policies}
          senderIds={senderIds}
          groups={groups}
          customers={customers}
          onRefresh={reloadData}
        />
      )}

      {activeTab === "customers" && (
        <CustomerAssignmentView
          customers={customers}
          senderIds={senderIds}
          groups={groups}
          policies={policies}
          onRefresh={reloadData}
          onViewSender={(s) => setDrawerSender(s)}
        />
      )}

      {/* CREATE / EDIT SENDER ID MODAL */}
      <SenderIdModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveSender}
        initialData={editingSender}
        groups={groups}
        customers={customers}
        suppliers={suppliers}
      />

      {/* SENDER ID DETAILS DRAWER */}
      <SenderIdDrawer
        isOpen={!!drawerSender}
        onClose={() => setDrawerSender(null)}
        sender={drawerSender}
        policies={policies}
        onEdit={(s) => {
          setDrawerSender(null);
          handleEdit(s);
        }}
        onToggleStatus={(id) => handleToggleStatus(id)}
        onDelete={(id) => {
          setDrawerSender(null);
          setSenderToDelete(id);
        }}
      />

      {/* DELETE CONFIRMATION DIALOG */}
      <DeleteConfirmDialog
        isOpen={!!senderToDelete}
        onClose={() => setSenderToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Sender ID Registration"
        description="Are you sure you want to delete this authorized sender ID? It will be permanently removed from all rotation pools and customer assignments. Live SMS traffic requesting this identity will be rejected by the switching core."
        confirmLabel="Confirm Delete"
      />

      {/* QUICK ASSIGN CUSTOMER MODAL */}
      {quickAssignSender && (
        <Modal
          isOpen={!!quickAssignSender}
          onClose={() => setQuickAssignSender(null)}
          title={`Assign Customer: ${quickAssignSender.senderId}`}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Select which customer has exclusive rights to submit traffic using the{" "}
              <strong className="text-slate-800">{quickAssignSender.senderId}</strong> sender identity.
            </p>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Target Customer</label>
              <select
                value={selectedQuickCustomerId}
                onChange={(e) => setSelectedQuickCustomerId(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-md bg-white font-sans"
              >
                <option value="NONE">Unassigned (Shared Platform Pool)</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName || c.displayName} ({c.customerCode || "CODE"})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button variant="outline" size="sm" onClick={() => setQuickAssignSender(null)} className="text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleQuickAssignCustomerSave} className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                Save Assignment
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* QUICK MOVE GROUP MODAL */}
      {quickMoveSender && (
        <Modal
          isOpen={!!quickMoveSender}
          onClose={() => setQuickMoveSender(null)}
          title={`Move to Pool: ${quickMoveSender.senderId}`}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Assign <strong className="text-slate-800">{quickMoveSender.senderId}</strong> into a functional rotation pool.
            </p>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">Sender Group / Pool</label>
              <select
                value={selectedQuickGroupId}
                onChange={(e) => setSelectedQuickGroupId(e.target.value)}
                className="w-full text-xs p-2 border border-slate-300 rounded-md bg-white font-sans"
              >
                <option value="NONE">Unassigned / Standalone</option>
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.messageCategory || "MULTI"})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button variant="outline" size="sm" onClick={() => setQuickMoveSender(null)} className="text-xs">
                Cancel
              </Button>
              <Button size="sm" onClick={handleQuickMoveGroupSave} className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                Update Pool
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
