"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  UserCog,
  Plus,
  Shield,
  Search,
  RefreshCw,
  Mail,
  Lock,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatDateTime } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usersApi, type AdminUserRecord, ApiClientError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Create Modal State
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "ADMIN" as "SUPER_ADMIN" | "ADMIN" | "OPERATOR" | "USER",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserRecord | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    role: "ADMIN" as "SUPER_ADMIN" | "ADMIN" | "OPERATOR" | "USER",
    password: "",
  });

  // Fetch users from backend API
  const fetchUsers = useCallback(async (search = "") => {
    try {
      const response = await usersApi.list({ search: search.trim() || undefined });
      if (response.success && response.data?.items) {
        setUsers(response.data.items);
      }
    } catch (err) {
      const message = err instanceof ApiClientError ? err.message : "Failed to load admin users";
      toast.error(message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers(searchQuery);
  }, [fetchUsers, searchQuery]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchUsers(searchQuery);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createForm.name.trim() || !createForm.email.trim()) {
      toast.error("Please fill in name and email");
      return;
    }
    if (createForm.password && createForm.password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await usersApi.create({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password.trim() || undefined,
        role: createForm.role,
      });

      if (res.success) {
        toast.success("Admin user created successfully", {
          description: `${res.data.name} (${res.data.email}) added to access roster.`,
        });
        setIsCreateOpen(false);
        setCreateForm({
          name: "",
          email: "",
          password: "",
          role: "ADMIN",
        });
        fetchUsers(searchQuery);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to create administrator");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setIsSubmitting(true);
    try {
      const payload: Partial<{ name: string; email: string; role: string; password?: string }> = {
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        role: editForm.role,
      };
      if (editForm.password.trim()) {
        payload.password = editForm.password.trim();
      }

      const res = await usersApi.update(editingUser.id, payload);
      if (res.success) {
        toast.success("Admin user updated", {
          description: `${res.data.name}'s profile and access permissions were saved.`,
        });
        setIsEditOpen(false);
        setEditingUser(null);
        fetchUsers(searchQuery);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to update administrator");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (user: AdminUserRecord) => {
    if (user.id === currentUser?.id) {
      toast.error("Action denied", { description: "You cannot delete your own active administrator account." });
      return;
    }

    if (!confirm(`Are you sure you want to remove administrator ${user.name} (${user.email})?`)) {
      return;
    }

    try {
      await usersApi.remove(user.id);
      toast.success("Administrator removed", {
        description: `${user.name} was removed from the access roster.`,
      });
      fetchUsers(searchQuery);
    } catch (err: any) {
      toast.error(err?.message || "Failed to remove user");
    }
  };

  const openEditModal = (user: AdminUserRecord) => {
    setEditingUser(user);
    setEditForm({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "",
    });
    setIsEditOpen(true);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "SUPER_ADMIN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-purple-100 text-purple-800 border border-purple-200">
            <ShieldAlert className="w-3 h-3 text-purple-600" /> SUPER ADMIN
          </span>
        );
      case "ADMIN":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Shield className="w-3 h-3 text-blue-600" /> ADMINISTRATOR
          </span>
        );
      case "OPERATOR":
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <UserCheck className="w-3 h-3 text-amber-600" /> NOC OPERATOR
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-800 border border-slate-200">
            USER
          </span>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Platform Admin Users & Access Control
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {users.length} Active Accounts
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Manage NOC engineers, switching operators, and system administrator access credentials
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="h-8 text-xs font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={() => setIsCreateOpen(true)}
            size="sm"
            className="h-8 text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Invite Admin User</span>
          </Button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <Input
            placeholder="Search by name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
      </div>

      {/* Users Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table className="w-full text-xs text-left font-mono text-[11px]">
            <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
              <TableRow>
                <TableHead className="py-2.5 px-3 font-sans">Full Name</TableHead>
                <TableHead className="py-2.5 px-3">Email Address</TableHead>
                <TableHead className="py-2.5 px-3 font-sans">Role Permission</TableHead>
                <TableHead className="py-2.5 px-3">Last Active</TableHead>
                <TableHead className="py-2.5 px-3">Status</TableHead>
                <TableHead className="py-2.5 px-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100">
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-blue-600" />
                    Loading administrator directory...
                  </TableCell>
                </TableRow>
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-8 text-center text-slate-500 font-sans">
                    No administrators found matching your search.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((admin) => (
                  <TableRow key={admin.id} className="hover:bg-slate-50">
                    <TableCell className="py-2.5 px-3 font-sans font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-[10px] font-mono shrink-0 uppercase">
                          {admin.name.slice(0, 2)}
                        </div>
                        <span>{admin.name}</span>
                        {admin.id === currentUser?.id && (
                          <span className="text-[9px] bg-blue-50 text-blue-600 font-mono px-1 py-0.2 rounded border border-blue-200">
                            YOU
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-blue-600">{admin.email}</TableCell>
                    <TableCell className="py-2.5 px-3 font-sans">{getRoleBadge(admin.role)}</TableCell>
                    <TableCell className="py-2.5 px-3 text-slate-500">
                      {admin.lastLoginAt ? formatDateTime(admin.lastLoginAt) : "Never logged in"}
                    </TableCell>
                    <TableCell className="py-2.5 px-3">
                      <StatusBadge status={admin.status === "ACTIVE" ? "Active" : "Suspended"} />
                    </TableCell>
                    <TableCell className="py-2.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1 font-sans">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditModal(admin)}
                          className="h-7 px-2 text-xs text-slate-600 hover:text-slate-900"
                        >
                          <Edit2 className="w-3 h-3 mr-1" /> Edit
                        </Button>
                        {admin.id !== currentUser?.id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(admin)}
                            className="h-7 px-2 text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        title="Invite New Administrator"
        subtitle="Provision access credentials for NOC engineers or system operators"
        maxWidth="md"
      >
        <form onSubmit={handleCreateSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="create-name">Full Name</Label>
            <Input
              id="create-name"
              required
              placeholder="e.g. Ramesh Thapa"
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-email">Work Email</Label>
            <Input
              id="create-email"
              type="email"
              required
              placeholder="operator@webstudiosms.com"
              value={createForm.email}
              onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-password">Initial Password</Label>
            <Input
              id="create-password"
              type="password"
              placeholder="Minimum 8 characters (default: WebstudioAdmin@2026)"
              value={createForm.password}
              onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
            />
            <p className="text-[10px] text-slate-500 font-mono">
              Leave blank to use default initial password: <code>WebstudioAdmin@2026</code>
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-role">Access Role</Label>
            <select
              id="create-role"
              className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
              value={createForm.role}
              onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as any })}
            >
              <option value="ADMIN">Administrator (Full Switching & Operations)</option>
              <option value="SUPER_ADMIN">Super Administrator (Root NOC Access)</option>
              <option value="OPERATOR">NOC Operator (Traffic & Monitoring Only)</option>
              <option value="USER">Read-Only Viewer</option>
            </select>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCreateOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Provisioning...
                </>
              ) : (
                "Provision Account"
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Administrator"
        subtitle={`Update details and permissions for ${editingUser?.name || ""}`}
        maxWidth="md"
      >
        <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Full Name</Label>
            <Input
              id="edit-name"
              required
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-email">Work Email</Label>
            <Input
              id="edit-email"
              type="email"
              required
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-role">Access Role</Label>
            <select
              id="edit-role"
              className="w-full h-9 rounded-md border border-slate-300 bg-white px-3 py-1 text-xs text-slate-900 shadow-sm focus:border-blue-500 focus:outline-none"
              value={editForm.role}
              onChange={(e) => setEditForm({ ...editForm, role: e.target.value as any })}
            >
              <option value="ADMIN">Administrator (Full Switching & Operations)</option>
              <option value="SUPER_ADMIN">Super Administrator (Root NOC Access)</option>
              <option value="OPERATOR">NOC Operator (Traffic & Monitoring Only)</option>
              <option value="USER">Read-Only Viewer</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-password">Reset Password (Optional)</Label>
            <Input
              id="edit-password"
              type="password"
              placeholder="Leave blank to keep existing password"
              value={editForm.password}
              onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> Saving Changes...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
