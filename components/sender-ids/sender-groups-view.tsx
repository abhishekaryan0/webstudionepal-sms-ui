"use client";

import React, { useState } from "react";
import {
  SenderIdRecord,
  SenderIdGroupRecord,
  SenderMessageCategory,
  CustomerRecord,
  senderIdGroupsApi,
} from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Modal } from "@/components/ui/modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Layers,
  Plus,
  Edit,
  Trash2,
  Users,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface SenderGroupsViewProps {
  groups: SenderIdGroupRecord[];
  senderIds: SenderIdRecord[];
  customers: CustomerRecord[];
  onRefresh: () => void;
  onViewSender: (sender: SenderIdRecord) => void;
}

export function SenderGroupsView({
  groups,
  senderIds,
  customers,
  onRefresh,
  onViewSender,
}: SenderGroupsViewProps) {
  // Modal states
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<SenderIdGroupRecord | null>(null);
  const [groupName, setGroupName] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupCategory, setGroupCategory] = useState<SenderMessageCategory | "MULTI">("OTP");
  const [assignedCustomerId, setAssignedCustomerId] = useState("NONE");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Manage Group Members Modal
  const [selectedGroupForMembers, setSelectedGroupForMembers] = useState<SenderIdGroupRecord | null>(null);
  const [isMembersModalOpen, setIsMembersModalOpen] = useState(false);

  // Group Delete Confirm Modal
  const [groupToDelete, setGroupToDelete] = useState<SenderIdGroupRecord | null>(null);

  const openCreateModal = () => {
    setEditingGroup(null);
    setGroupName("");
    setGroupDescription("");
    setGroupCategory("OTP");
    setAssignedCustomerId("NONE");
    setIsGroupModalOpen(true);
  };

  const openEditModal = (group: SenderIdGroupRecord) => {
    setEditingGroup(group);
    setGroupName(group.name);
    setGroupDescription(group.description || "");
    setGroupCategory((group.messageCategory as SenderMessageCategory) || "MULTI");
    setAssignedCustomerId(group.customerId || "NONE");
    setIsGroupModalOpen(true);
  };

  const handleSaveGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      toast.error("Group name is required");
      return;
    }

    try {
      setIsSubmitting(true);
      const payload: any = {
        name: groupName.trim(),
        description: groupDescription.trim() || undefined,
        messageCategory: groupCategory === "MULTI" ? undefined : groupCategory,
        customerId: assignedCustomerId === "NONE" ? null : assignedCustomerId,
      };

      if (editingGroup) {
        await senderIdGroupsApi.update(editingGroup.id, payload);
        toast.success(`Updated group ${groupName}`);
      } else {
        await senderIdGroupsApi.create(payload);
        toast.success(`Created sender group ${groupName}`);
      }

      setIsGroupModalOpen(false);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to save group");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleGroup = async (group: SenderIdGroupRecord) => {
    try {
      const nextStatus = group.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
      await senderIdGroupsApi.update(group.id, { status: nextStatus });
      toast.success(`Group ${group.name} is now ${nextStatus}`);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to toggle status");
    }
  };

  const handleDeleteGroup = async () => {
    if (!groupToDelete) return;
    try {
      await senderIdGroupsApi.delete(groupToDelete.id);
      toast.success(`Deleted sender group ${groupToDelete.name}`);
      setGroupToDelete(null);
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete group");
    }
  };

  const openMembersModal = (group: SenderIdGroupRecord) => {
    setSelectedGroupForMembers(group);
    setIsMembersModalOpen(true);
  };

  const handleAddSenderToGroup = async (senderIdRecordId: string) => {
    if (!selectedGroupForMembers) return;
    try {
      await senderIdGroupsApi.addMember(selectedGroupForMembers.id, senderIdRecordId);
      toast.success("Added sender ID to group");
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to add to group");
    }
  };

  const handleRemoveSenderFromGroup = async (senderIdRecordId: string) => {
    if (!selectedGroupForMembers) return;
    try {
      await senderIdGroupsApi.removeMember(selectedGroupForMembers.id, senderIdRecordId);
      toast.success("Removed sender ID from group");
      onRefresh();
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove from group");
    }
  };

  // Helper to determine member identities for a group
  const getGroupMembers = (group: SenderIdGroupRecord) => {
    const memberIds = new Set(group.members?.map((m) => m.senderIdId) || []);
    return senderIds.filter(
      (s) => memberIds.has(s.id) || s.groupMemberships?.some((gm) => gm.groupId === group.id)
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white border border-slate-200 rounded-lg shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            Sender ID Groups & Pools
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize multiple authorized sender identities into functional pools for automated rotation and multi-tenant assignment.
          </p>
        </div>

        <Button
          onClick={openCreateModal}
          size="sm"
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
        >
          <Plus className="w-3.5 h-3.5 mr-1" /> Create Sender Pool
        </Button>
      </div>

      {/* Pools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {groups.map((group) => {
          const memberSenders = getGroupMembers(group);
          const activeMembers = memberSenders.filter(
            (s) => s.operationalStatus === "ACTIVE" && s.approvalStatus === "APPROVED"
          );
          const customerLabel =
            group.customer?.companyName ||
            group.customer?.displayName ||
            (group.customerId ? "Dedicated Customer" : "Platform Pool");

          return (
            <div
              key={group.id}
              className="bg-white border border-slate-200 rounded-lg shadow-sm p-4 flex flex-col justify-between hover:border-slate-300 transition-colors"
            >
              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded bg-blue-50 text-blue-700 flex items-center justify-center font-bold text-xs shrink-0">
                      <Layers className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-xs text-slate-900 tracking-tight">{group.name}</h3>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {group.messageCategory || "MULTI"}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleGroup(group)}
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                      group.status === "ACTIVE"
                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {group.status}
                  </button>
                </div>

                <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed font-sans">
                  {group.description || "No description provided."}
                </p>

                {/* Scope & Count */}
                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-1 text-[11px]">
                    <Building2 className="w-3 h-3 text-slate-400" />
                    <span className="truncate max-w-[140px]">{customerLabel}</span>
                  </div>

                  <div className="text-[11px] font-medium text-slate-700">
                    <span className="font-bold text-blue-600">{activeMembers.length}</span> / {memberSenders.length} Active IDs
                  </div>
                </div>

                {/* Member Badges */}
                <div className="mt-3">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                    Enrolled Identities ({memberSenders.length}):
                  </span>
                  {memberSenders.length === 0 ? (
                    <span className="text-xs text-slate-400 italic block">No sender IDs in this group yet.</span>
                  ) : (
                    <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                      {memberSenders.slice(0, 6).map((s) => (
                        <button
                          key={s.id}
                          onClick={() => onViewSender(s)}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-mono border hover:underline ${
                            s.operationalStatus === "ACTIVE" && s.approvalStatus === "APPROVED"
                              ? "bg-slate-50 text-slate-800 border-slate-200"
                              : "bg-amber-50 text-amber-800 border-amber-200"
                          }`}
                          title={`Click to inspect ${s.senderId}`}
                        >
                          {s.senderId}
                        </button>
                      ))}
                      {memberSenders.length > 6 && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-600">
                          +{memberSenders.length - 6} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openMembersModal(group)}
                  className="text-xs h-8 text-blue-600 hover:text-blue-700"
                >
                  <Users className="w-3 h-3 mr-1" /> Manage Members
                </Button>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => openEditModal(group)}
                    className="h-8 w-8 p-0 text-slate-600 hover:text-slate-900"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setGroupToDelete(group)}
                    className="h-8 w-8 p-0 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE / EDIT GROUP MODAL */}
      <Modal
        isOpen={isGroupModalOpen}
        onClose={() => setIsGroupModalOpen(false)}
        title={editingGroup ? `Edit Group: ${editingGroup.name}` : "Create New Sender Pool"}
      >
        <form onSubmit={handleSaveGroup} className="space-y-3.5">
          <div>
            <Label className="text-xs font-semibold text-slate-700">
              Group / Pool Name <span className="text-rose-500">*</span>
            </Label>
            <Input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. OTP Sender Pool or Nepal Direct Pool"
              className="text-xs mt-1"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-semibold text-slate-700">Message Category Scope</Label>
              <Select value={groupCategory} onValueChange={(v: any) => setGroupCategory(v)}>
                <SelectTrigger className="text-xs mt-1">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OTP">OTP / 2FA</SelectItem>
                  <SelectItem value="TRANSACTIONAL">Transactional</SelectItem>
                  <SelectItem value="PROMOTIONAL">Promotional</SelectItem>
                  <SelectItem value="SERVICE">Service Alerts</SelectItem>
                  <SelectItem value="MULTI">Multi-Category (Mixed)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-xs font-semibold text-slate-700">Customer Scope</Label>
              <Select value={assignedCustomerId} onValueChange={(v) => setAssignedCustomerId(v)}>
                <SelectTrigger className="text-xs mt-1">
                  <SelectValue placeholder="Scope" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">Global / Platform Wide</SelectItem>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.companyName || c.displayName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs font-semibold text-slate-700">Description</Label>
            <textarea
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              placeholder="Operational routing purpose for this group..."
              rows={2}
              className="w-full text-xs p-2 border border-slate-200 rounded-md mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsGroupModalOpen(false)}
              className="text-xs"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {editingGroup ? "Save Changes" : "Create Pool"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MANAGE GROUP MEMBERS MODAL */}
      {selectedGroupForMembers && (() => {
        const currentMembers = getGroupMembers(selectedGroupForMembers);
        const currentMemberIds = new Set(currentMembers.map((m) => m.id));
        const availableSenders = senderIds.filter((s) => !currentMemberIds.has(s.id));

        return (
          <Modal
            isOpen={isMembersModalOpen}
            onClose={() => setIsMembersModalOpen(false)}
            title={`Manage Pool Members: ${selectedGroupForMembers.name}`}
          >
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Add or remove authorized sender IDs from{" "}
                <span className="font-semibold text-slate-800">{selectedGroupForMembers.name}</span>.
              </p>

              {/* Current members */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Current Pool Members ({currentMembers.length})
                </h4>
                <div className="border border-slate-200 rounded-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {currentMembers.length === 0 ? (
                    <p className="p-3 text-xs text-slate-400 italic">No sender IDs in this group yet.</p>
                  ) : (
                    currentMembers.map((item) => (
                      <div key={item.id} className="p-2.5 flex items-center justify-between text-xs hover:bg-slate-50">
                        <div>
                          <span className="font-mono font-bold text-slate-900">{item.senderId}</span>
                          <span className="text-slate-500 ml-2">({item.displayName || item.senderType})</span>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveSenderFromGroup(item.id)}
                          className="h-7 text-[11px] text-rose-600 hover:text-rose-700"
                        >
                          Remove
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Available sender IDs to add */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                  Available Sender IDs to Add ({availableSenders.length})
                </h4>
                <div className="border border-slate-200 rounded-lg max-h-48 overflow-y-auto divide-y divide-slate-100">
                  {availableSenders.length === 0 ? (
                    <p className="p-3 text-xs text-slate-400 italic">All registered sender IDs are already in this group.</p>
                  ) : (
                    availableSenders.map((item) => (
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
                          onClick={() => handleAddSenderToGroup(item.id)}
                          className="h-7 text-[11px] text-blue-600 hover:text-blue-700"
                        >
                          + Add
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-200">
                <Button variant="outline" size="sm" onClick={() => setIsMembersModalOpen(false)} className="text-xs">
                  Done
                </Button>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* CONFIRM DELETE MODAL */}
      {groupToDelete && (
        <Modal
          isOpen={!!groupToDelete}
          onClose={() => setGroupToDelete(null)}
          title={`Delete Group: ${groupToDelete.name}`}
        >
          <div className="space-y-4">
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-800 flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div>
                Are you sure you want to delete <span className="font-semibold">{groupToDelete.name}</span>?
                <p className="mt-1">
                  Sender IDs belonging to this group will become unassigned and will not be deleted.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setGroupToDelete(null)} className="text-xs">
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDeleteGroup}
                className="text-xs bg-rose-600 hover:bg-rose-700"
              >
                Confirm Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
