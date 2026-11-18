"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";

const CHROMELESS_ROUTES = ["/login"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  if (CHROMELESS_ROUTES.includes(pathname)) {
    return (
      <>
        {children}
        <Toaster position="top-right" richColors closeButton />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <Header collapsed={collapsed} />

      {/* Main Container */}
      <main
        className={cn(
          "transition-all duration-300 pt-14 min-h-screen flex flex-col",
          collapsed ? "pl-16" : "pl-64",
        )}
      >
        {/* Top Operational Notice */}
        <div className="bg-slate-900 text-slate-300 text-[11px] px-4 py-1.5 flex items-center justify-between border-b border-slate-800 font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span className="text-white font-semibold">
              REVOX TELECOM SWITCHING CONSOLE
            </span>
            <span className="text-slate-400 hidden md:inline">
              | Upstream Provider: Nepal SMS Provider (HTTP API v2)
            </span>
            <span className="text-slate-400 hidden lg:inline">
              | Ingress SMPP: 2775 | Ingress HTTP: 443
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 text-[10px]">
            <span className="bg-emerald-950/80 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-700/50">
              Production Gateway (Carrier Interconnected)
            </span>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-4 md:p-6 overflow-x-hidden">{children}</div>

        {/* Footer */}
        <footer className="h-10 border-t border-slate-200 bg-white px-4 md:px-6 flex items-center justify-between text-xs text-slate-500 font-mono">
          <div>
            Revox Telecom v2.6.0-NOC &bull; Wholesale SMS Connectivity &
            Switching
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span className="text-emerald-600 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              All Switching Nodes Healthy
            </span>
            <span>Local Time: UTC+05:45 (Nepal Standard)</span>
          </div>
        </footer>
      </main>

      {/* Toast System Notifications */}
      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}
