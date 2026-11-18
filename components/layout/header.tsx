"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  RefreshCw,
  Zap,
  Radio,
  AlertTriangle,
  Info,
  CheckCircle2,
  LogOut,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { dashboardApi, DashboardAuditItem } from "@/lib/api-client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function Header({ collapsed }: { collapsed: boolean }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [activeBinds, setActiveBinds] = useState(0);
  const [totalTps, setTotalTps] = useState(0);
  const [systemEvents, setSystemEvents] = useState<DashboardAuditItem[]>([]);

  const fetchTelemetry = useCallback(async () => {
    try {
      const res = await dashboardApi.getSummary();
      if (res.success && res.data) {
        setIsOnline(res.data.switchingOnline);
        setActiveBinds(res.data.kpi.smppSessionsCount);
        setTotalTps(res.data.kpi.totalTps);
        setSystemEvents(res.data.systemEvents || []);
      }
    } catch {
      setIsOnline(false);
    }
  }, []);

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 25000);
    return () => clearInterval(interval);
  }, [fetchTelemetry]);

  const handleSignOut = async () => {
    await logout();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/traffic?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSyncTelemetry = async () => {
    setIsRefreshing(true);
    await fetchTelemetry();
    toast.success("NOC Telemetry Synchronized", {
      description: "Live operational telemetry synchronized.",
    });
    setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <header
      className={cn(
        "fixed top-0 right-0 z-20 h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 transition-all duration-300",
        collapsed ? "left-16" : "left-64"
      )}
    >
      {/* Left: Operational Status Ticker */}
      <div className="flex items-center gap-4 text-xs font-mono">
        <div
          className={cn(
            "flex items-center gap-2 border px-2.5 py-1 rounded-md transition-colors",
            isOnline
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-rose-50 text-rose-700 border-rose-200"
          )}
        >
          <span
            className={cn(
              "w-2 h-2 rounded-full",
              isOnline
                ? "bg-emerald-500 status-pulse-green"
                : "bg-rose-500 animate-ping"
            )}
          ></span>
          <span className="font-semibold uppercase tracking-wider text-[11px]">
            {isOnline ? "SWITCHING ENGINE ONLINE" : "SWITCHING ENGINE DISCONNECTED"}
          </span>
        </div>

        <div className="hidden xl:flex items-center gap-2 bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-md">
          <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>PORT 2775 (SMPP)</span>
          <span className="text-slate-400">|</span>
          <span className="text-blue-700 font-bold">{activeBinds} Active Binds</span>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-md font-bold">
          <Zap className="w-3.5 h-3.5 text-blue-600" />
          <span>CURRENT TPS: {totalTps} msg/s</span>
        </div>
      </div>

      {/* Right Controls: Search, Sync Telemetry, Notifications, Admin Profile */}
      <div className="flex items-center gap-3">
        {/* Quick Message Search */}
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            type="text"
            placeholder="Search Msg ID (SB-xxx / MSG-xxx)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-8 pl-8 w-56 lg:w-64 font-mono text-xs"
          />
        </form>

        {/* Sync Telemetry Button */}
        <Button
          onClick={handleSyncTelemetry}
          disabled={isRefreshing}
          variant="dark"
          size="sm"
          title="Synchronize live wholesale SMS switching and account telemetry"
        >
          <RefreshCw className={cn("w-3.5 h-3.5 text-blue-400", isRefreshing && "animate-spin")} />
          <span className="hidden sm:inline">Sync Telemetry</span>
        </Button>

        {/* Notifications Popover */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className="relative"
              title="System Events & Audit Alerts"
            >
              <Bell className="w-4 h-4" />
              {systemEvents.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white"></span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 md:w-96 p-0 shadow-lg">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 bg-slate-50">
              <span className="font-semibold text-xs text-slate-900 font-mono uppercase">
                System Audit Stream
              </span>
              <span className="text-[10px] text-blue-600 font-mono font-medium">
                Live DB Events
              </span>
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
              {systemEvents.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 font-mono">
                  No system audit events recorded yet.
                </div>
              ) : (
                systemEvents.slice(0, 5).map((evt) => (
                  <div key={evt.id} className="p-3 hover:bg-slate-50 transition">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-slate-800 text-[11px] flex items-center gap-1.5">
                        {evt.severity === "Warning" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        ) : evt.severity === "Error" ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                        ) : (
                          <Info className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        )}
                        <span className="truncate max-w-[200px]">{evt.title}</span>
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {evt.timestamp.slice(11, 19)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-tight line-clamp-2">
                      {evt.description}
                    </p>
                  </div>
                ))
              )}
            </div>
            <DropdownMenuItem
              onSelect={() => router.push("/system-events")}
              className="justify-center rounded-none border-t border-slate-100 bg-slate-50 py-2 text-xs font-medium text-blue-600 focus:text-blue-700 font-mono"
            >
              View All Audit Events &rarr;
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Super Admin User Indicator */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 pl-3 border-l border-slate-200 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring/40">
            <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs font-mono uppercase">
              {user?.name ? user.name.slice(0, 2) : "SA"}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-semibold text-slate-800 leading-tight">
                {user?.name || "Super Administrator"}
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {user?.role ? `${user.role} Access` : "NOC Root Access"}
              </span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 shadow-lg">
            <DropdownMenuLabel className="font-mono text-[11px] text-slate-500 truncate">
              {user?.email ? `Signed in as ${user.email}` : "Signed in as root@noc"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => router.push("/admin-users")}>
              <User className="w-4 h-4 mr-2" /> Admin Users
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleSignOut} className="text-rose-600 focus:text-rose-700">
              <LogOut className="w-4 h-4 mr-2" /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
