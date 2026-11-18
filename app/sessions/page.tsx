"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Radio,
  Search,
  RefreshCw,
  PowerOff,
  History,
  ShieldAlert,
  Terminal,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Server,
  Lock,
  UserCheck,
  Globe,
  Loader2,
  Trash2,
  Shield,
  Layers,
  ArrowUpRight,
} from "lucide-react";
import {
  customersApi,
  usersApi,
  type GatewaySessionRecord,
  type AdminSessionRecord,
  ApiClientError,
} from "@/lib/api-client";
import { StatusBadge } from "@/components/ui/status-badge";
import { StatCard } from "@/components/ui/stat-card";
import { formatNumber } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function SessionsPage() {
  const [gatewaySessions, setGatewaySessions] = useState<GatewaySessionRecord[]>([]);
  const [adminSessions, setAdminSessions] = useState<AdminSessionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"gateway" | "admin">("gateway");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [terminatingId, setTerminatingId] = useState<string | null>(null);

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      const [gatewayRes, adminRes] = await Promise.all([
        customersApi.listGatewaySessions(),
        usersApi.listSessions(),
      ]);

      if (gatewayRes.data) {
        setGatewaySessions(gatewayRes.data || []);
      }
      if (adminRes.data) {
        setAdminSessions(adminRes.data || []);
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : "Failed to load active sessions";
      console.error(err);
      toast.error(msg);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchSessions();
  };

  // Revoke Admin Session
  const handleRevokeAdminSession = async (session: AdminSessionRecord) => {
    if (
      !confirm(
        `Are you sure you want to terminate session for ${session.user?.email || "this user"} (IP: ${session.ipAddress})?\n\nThe user will be immediately logged out.`
      )
    ) {
      return;
    }

    try {
      setTerminatingId(session.id);
      await usersApi.revokeSession(session.id);
      toast.success("Administrator session revoked successfully!");
      fetchSessions();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to terminate session");
    } finally {
      setTerminatingId(null);
    }
  };

  // Filter Gateway Sessions
  const filteredGatewaySessions = gatewaySessions.filter((s) => {
    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    if (!searchTerm.trim()) return matchesStatus;
    const term = searchTerm.toLowerCase();
    return (
      matchesStatus &&
      (s.sessionId.toLowerCase().includes(term) ||
        s.customerName.toLowerCase().includes(term) ||
        s.customerCode.toLowerCase().includes(term) ||
        s.systemId.toLowerCase().includes(term) ||
        s.remoteIp.includes(term))
    );
  });

  // Filter Admin Sessions
  const filteredAdminSessions = adminSessions.filter((s) => {
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "Bound" && s.isActive) ||
      (statusFilter === "Disconnected" && !s.isActive);
    if (!searchTerm.trim()) return matchesStatus;
    const term = searchTerm.toLowerCase();
    return (
      matchesStatus &&
      ((s.user?.email && s.user.email.toLowerCase().includes(term)) ||
        (s.user?.name && s.user.name.toLowerCase().includes(term)) ||
        s.ipAddress.includes(term) ||
        s.userAgent.toLowerCase().includes(term))
    );
  });

  // KPI Calculations
  const boundGatewayCount = gatewaySessions.filter((s) => s.status === "Bound").length;
  const totalIngressTps = gatewaySessions
    .filter((s) => s.status === "Bound")
    .reduce((sum, s) => sum + (s.currentTps || 0), 0);
  const activeAdminCount = adminSessions.filter((s) => s.isActive).length;
  const totalMessagesIngress = gatewaySessions.reduce(
    (sum, s) => sum + (s.messagesSubmitted || 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Real-Time Gateway & Operator Sessions
            </h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase">
              {boundGatewayCount} Active Ingress {boundGatewayCount === 1 ? "Link" : "Links"}
            </span>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              {activeAdminCount} Live {activeAdminCount === 1 ? "Admin" : "Admins"}
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Active downstream customer protocol sockets, wholesale API ingress connections, and platform administrative sessions
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing || loading}
            className="h-8 text-xs font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1 ${isRefreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button asChild variant="outline" size="sm" className="h-8 text-xs font-mono">
            <Link href="/customer-connections">
              <Server className="w-3.5 h-3.5 mr-1 text-slate-600" />
              Connections Matrix
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <StatCard
          title="Active Gateway Binds"
          value={boundGatewayCount}
          subtitle="Downstream customer gateways"
          icon={Radio}
          highlightColor="emerald"
        />
        <StatCard
          title="Ingress TPS Rate"
          value={`${formatNumber(totalIngressTps)} TPS`}
          subtitle="Peak downstream capacity"
          icon={Zap}
          highlightColor="amber"
        />
        <StatCard
          title="Active Admin Logins"
          value={activeAdminCount}
          subtitle="PostgreSQL sessions table"
          icon={UserCheck}
          highlightColor="blue"
        />
        <StatCard
          title="Ingress Messages Logged"
          value={formatNumber(totalMessagesIngress)}
          subtitle="Submitted through ingress"
          icon={Server}
          highlightColor="cyan"
        />
      </div>

      {/* Main Tabbed Interface */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <TabsList className="bg-slate-100 p-1 border border-slate-200 rounded-lg">
            <TabsTrigger value="gateway" className="text-xs font-mono font-bold px-3 py-1.5">
              <Radio className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              Gateway Ingress Sockets ({gatewaySessions.length})
            </TabsTrigger>
            <TabsTrigger value="admin" className="text-xs font-mono font-bold px-3 py-1.5">
              <Lock className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              Platform Admin Sessions ({adminSessions.length})
            </TabsTrigger>
          </TabsList>

          {/* Search Controls */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <div className="relative w-64">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <Input
                type="text"
                placeholder={activeTab === "gateway" ? "Filter customer, system ID, IP..." : "Filter admin, IP, device..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 text-xs h-8 bg-white"
              />
            </div>
          </div>
        </div>

        {/* Tab 1: Gateway Ingress Sessions */}
        <TabsContent value="gateway" className="space-y-3 mt-0">
          <Card className="overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-slate-500 font-sans">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                Loading gateway ingress connections, please wait...
              </div>
            ) : filteredGatewaySessions.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-sans space-y-2">
                <Radio className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
                <div className="text-sm font-semibold text-slate-700">No gateway ingress sessions found</div>
                <p className="text-xs text-slate-500">
                  {searchTerm ? "No customer ingress sockets match search criteria." : "No customer gateways are configured."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="w-full text-xs text-left font-mono text-[11px]">
                  <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                    <TableRow>
                      <TableHead className="py-2.5 px-3">Session ID</TableHead>
                      <TableHead className="py-2.5 px-3 font-sans">Customer Platform</TableHead>
                      <TableHead className="py-2.5 px-3">System / Key ID</TableHead>
                      <TableHead className="py-2.5 px-3">Remote Client IP</TableHead>
                      <TableHead className="py-2.5 px-3">Protocol / Bind</TableHead>
                      <TableHead className="py-2.5 px-3">Last Activity</TableHead>
                      <TableHead className="py-2.5 px-3">Messages Ingress</TableHead>
                      <TableHead className="py-2.5 px-3">Live TPS</TableHead>
                      <TableHead className="py-2.5 px-3">Status</TableHead>
                      <TableHead className="py-2.5 px-3 text-right font-sans">Operator Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100">
                    {filteredGatewaySessions.map((sess) => (
                      <TableRow key={sess.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Session ID */}
                        <TableCell className="py-3 px-3">
                          <span className="font-bold text-blue-600 block">{sess.sessionId}</span>
                          <span className="text-[10px] text-slate-400">
                            Since {new Date(sess.connectedAt).toLocaleDateString()}
                          </span>
                        </TableCell>

                        {/* Customer Platform */}
                        <TableCell className="py-3 px-3 font-sans">
                          <Link
                            href={`/customers/${sess.customerId}`}
                            className="font-bold text-slate-900 hover:text-blue-600 flex items-center gap-1"
                          >
                            {sess.customerName}
                            <ArrowUpRight className="w-3 h-3 text-slate-400" />
                          </Link>
                          <span className="block text-[10px] text-slate-400 font-mono">
                            {sess.customerCode}
                          </span>
                        </TableCell>

                        {/* System / Key ID */}
                        <TableCell className="py-3 px-3">
                          <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">
                            {sess.systemId.slice(0, 16)}...
                          </span>
                        </TableCell>

                        {/* Remote Client IP */}
                        <TableCell className="py-3 px-3 text-slate-600">
                          <span className="inline-flex items-center gap-1">
                            <Globe className="w-3 h-3 text-slate-400" />
                            {sess.remoteIp}
                          </span>
                        </TableCell>

                        {/* Bind Type */}
                        <TableCell className="py-3 px-3">
                          <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200 text-[10px] font-bold">
                            {sess.bindType}
                          </span>
                        </TableCell>

                        {/* Last Activity */}
                        <TableCell className="py-3 px-3 text-slate-500">
                          {new Date(sess.lastActivity).toLocaleTimeString()}
                        </TableCell>

                        {/* Messages Ingress */}
                        <TableCell className="py-3 px-3 text-slate-800 font-bold">
                          {formatNumber(sess.messagesSubmitted)}
                        </TableCell>

                        {/* Live TPS */}
                        <TableCell className="py-3 px-3 font-bold">
                          {sess.currentTps > 0 ? (
                            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              {sess.currentTps} TPS
                            </span>
                          ) : (
                            <span className="text-slate-400">0 TPS</span>
                          )}
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-3 px-3">
                          <StatusBadge status={sess.status} />
                        </TableCell>

                        {/* Action */}
                        <TableCell className="py-3 px-3 text-right font-sans">
                          <Button asChild variant="outline" size="xs" className="h-7 text-[11px]">
                            <Link href={`/customers/${sess.customerId}`}>
                              Manage Link
                            </Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>

        {/* Tab 2: Platform Administrator Sessions */}
        <TabsContent value="admin" className="space-y-3 mt-0">
          <Card className="overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-slate-500 font-sans">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                Loading administrator sessions, please wait...
              </div>
            ) : filteredAdminSessions.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-sans space-y-2">
                <UserCheck className="w-8 h-8 mx-auto text-slate-400 stroke-[1.5]" />
                <div className="text-sm font-semibold text-slate-700">No admin sessions match filter</div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table className="w-full text-xs text-left font-mono text-[11px]">
                  <TableHeader className="bg-slate-100 text-slate-600 uppercase border-b border-slate-200">
                    <TableRow>
                      <TableHead className="py-2.5 px-3">Session Token</TableHead>
                      <TableHead className="py-2.5 px-3 font-sans">Administrator</TableHead>
                      <TableHead className="py-2.5 px-3">Role</TableHead>
                      <TableHead className="py-2.5 px-3">IP Address</TableHead>
                      <TableHead className="py-2.5 px-3">Device / User Agent</TableHead>
                      <TableHead className="py-2.5 px-3">Signed In</TableHead>
                      <TableHead className="py-2.5 px-3">Expires At</TableHead>
                      <TableHead className="py-2.5 px-3">Session State</TableHead>
                      <TableHead className="py-2.5 px-3 text-right font-sans">Terminate Session</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody className="divide-y divide-slate-100">
                    {filteredAdminSessions.map((session) => (
                      <TableRow key={session.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* Token Prefix */}
                        <TableCell className="py-3 px-3">
                          <span className="font-mono text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-[10px]">
                            {session.tokenPrefix}
                          </span>
                        </TableCell>

                        {/* Administrator */}
                        <TableCell className="py-3 px-3 font-sans">
                          <span className="font-bold text-slate-900 block">
                            {session.user?.name || "Administrator"}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {session.user?.email}
                          </span>
                        </TableCell>

                        {/* Role */}
                        <TableCell className="py-3 px-3">
                          <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-800 border border-purple-200 font-bold text-[10px]">
                            {session.user?.role || "ADMIN"}
                          </span>
                        </TableCell>

                        {/* IP Address */}
                        <TableCell className="py-3 px-3 text-slate-700 font-bold">
                          {session.ipAddress}
                        </TableCell>

                        {/* Device / User Agent */}
                        <TableCell className="py-3 px-3 text-slate-500 max-w-[180px] truncate" title={session.userAgent}>
                          {session.userAgent}
                        </TableCell>

                        {/* Signed In */}
                        <TableCell className="py-3 px-3 text-slate-500">
                          {new Date(session.createdAt).toLocaleString()}
                        </TableCell>

                        {/* Expires At */}
                        <TableCell className="py-3 px-3 text-slate-500">
                          {new Date(session.expiresAt).toLocaleDateString()}
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-3 px-3">
                          {session.isActive ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 status-pulse-green"></span>
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-[10px] font-bold">
                              Expired
                            </span>
                          )}
                        </TableCell>

                        {/* Terminate Action */}
                        <TableCell className="py-3 px-3 text-right font-sans">
                          <Button
                            onClick={() => handleRevokeAdminSession(session)}
                            disabled={terminatingId === session.id}
                            variant="ghost-destructive"
                            size="xs"
                            className="h-7 px-2 text-[10px]"
                            title="Force logout and delete session record"
                          >
                            {terminatingId === session.id ? (
                              <Loader2 className="w-3 h-3 animate-spin mr-1" />
                            ) : (
                              <Trash2 className="w-3 h-3 mr-1" />
                            )}
                            Revoke
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
