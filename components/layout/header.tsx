"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  RefreshCw,
  ShieldCheck,
  Zap,
  Radio,
  Server,
  ExternalLink,
  ChevronRight,
  AlertTriangle,
  Info,
  CheckCircle2,
} from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function Header({ collapsed }: { collapsed: boolean }) {
  const router = useRouter();
  const { messages, smppSessions, systemEvents, simulateIncomingTraffic } = useAppData();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Calculate live TPS across sessions & HTTP
  const activeSessionsTps = smppSessions.reduce((acc, s) => acc + (s.status === "Bound" ? s.currentTps : 0), 0);
  const totalTps = activeSessionsTps + 38; // 38 TPS from HTTP accounts

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/message-mapping?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSimulateTraffic = () => {
    setIsRefreshing(true);
    simulateIncomingTraffic();
    toast.success("Simulated incoming SMS traffic packet processed through switching engine!", {
      description: "Route: Nepal Direct Premium (+977) -> Nepal SMS Provider (HTTP 200)",
    });
    setTimeout(() => setIsRefreshing(false), 600);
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
        <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-md">
          <span className="w-2 h-2 rounded-full bg-emerald-500 status-pulse-green"></span>
          <span className="font-semibold uppercase tracking-wider text-[11px]">SWITCHING ENGINE ONLINE</span>
        </div>

        <div className="hidden xl:flex items-center gap-2 bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-md">
          <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
          <span>PORT 2775 (SMPP)</span>
          <span className="text-slate-400">|</span>
          <span className="text-blue-700 font-bold">{smppSessions.filter(s => s.status === "Bound").length} Active Binds</span>
        </div>

        <div className="hidden lg:flex items-center gap-2 bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-md font-bold">
          <Zap className="w-3.5 h-3.5 text-blue-600" />
          <span>CURRENT TPS: {totalTps} msg/s</span>
        </div>
      </div>

      {/* Right Controls: Search, Simulate Tick, Notifications, Admin Profile */}
      <div className="flex items-center gap-3">
        {/* Quick Message Search */}
        <form onSubmit={handleSearch} className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search Msg ID (SB-xxx / NP-xxx)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 pr-3 py-1 text-xs border border-slate-200 rounded-md w-56 lg:w-64 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
          />
        </form>

        {/* Simulate Live Traffic Button */}
        <button
          onClick={handleSimulateTraffic}
          disabled={isRefreshing}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 transition shadow-sm active:scale-95 disabled:opacity-50"
          title="Simulate wholesale SMS packet ingress through the switching pipeline"
        >
          <RefreshCw className={cn("w-3.5 h-3.5 text-blue-400", isRefreshing && "animate-spin")} />
          <span className="hidden sm:inline">Simulate Ingress</span>
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition"
            title="System Events & NOC Alerts"
          >
            <Bell className="w-4 h-4" />
            {systemEvents.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 md:w-96 bg-white border border-slate-200 rounded-lg shadow-xl py-2 z-50">
              <div className="flex items-center justify-between px-3 py-1.5 border-b border-slate-100">
                <span className="font-semibold text-xs text-slate-900">Recent NOC System Events</span>
                <span className="text-[10px] text-blue-600 font-mono font-medium">Real-time Stream</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 text-xs">
                {systemEvents.slice(0, 5).map((evt) => (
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
                        {evt.title}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {evt.timestamp.slice(11, 19)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-tight">{evt.description}</p>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-100 px-3 py-1.5 bg-slate-50 text-center">
                <button
                  onClick={() => {
                    setShowNotifications(false);
                    router.push("/system-events");
                  }}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All System Events &rarr;
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Super Admin User Indicator */}
        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-7 h-7 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-xs font-mono">
            SA
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-semibold text-slate-800 leading-tight">Super Administrator</span>
            <span className="text-[10px] text-slate-500 font-mono">NOC Root Access</span>
          </div>
        </div>
      </div>
    </header>
  );
}
