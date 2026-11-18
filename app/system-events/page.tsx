"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Bell, Search, RefreshCw, Filter, AlertTriangle, ShieldCheck, CheckCircle2 } from "lucide-react";
import { monitoringApi, SystemEventRecord } from "@/lib/api-client";
import { formatDateTime } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SystemEventsPage() {
  const [events, setEvents] = useState<SystemEventRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");

  const fetchEvents = useCallback(async (isSilent = false) => {
    if (!isSilent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await monitoringApi.getSystemEvents(100);
      if (res.success && Array.isArray(res.data)) {
        setEvents(res.data);
      }
    } catch (err) {
      console.error("Failed to load system events:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filtered = events.filter((evt) => {
    const matchesSearch =
      evt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.actor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSev = severityFilter === "ALL" || evt.severity === severityFilter;
    const matchesCat = categoryFilter === "ALL" || evt.category === categoryFilter;
    return matchesSearch && matchesSev && matchesCat;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              NOC Operational System Events
            </h1>
            <span className="text-[10px] font-mono font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded uppercase">
              REAL-TIME EVENT STREAM
            </span>
          </div>
          <p className="text-xs text-slate-500 font-mono mt-0.5">
            Telecom events: SMPP bind/unbind, supplier heartbeat timeouts, automated route switching, and balance rate-limiting
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => fetchEvents(true)}
            variant="outline"
            size="sm"
            disabled={loading || refreshing}
            className="h-8 gap-1.5 text-xs text-slate-600 font-mono"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-blue-600" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      <Card className="p-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs border border-slate-200 shadow-xs">
        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search events, actor, details..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 h-8 text-xs font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px]">Category:</span>
            <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v)}>
              <SelectTrigger className="h-8 w-auto min-w-[120px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Categories</SelectItem>
                <SelectItem value="SMPP">SMPP</SelectItem>
                <SelectItem value="HTTP">HTTP</SelectItem>
                <SelectItem value="Routing">Routing</SelectItem>
                <SelectItem value="Supplier">Supplier</SelectItem>
                <SelectItem value="Security">Security</SelectItem>
                <SelectItem value="Billing">Billing</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-slate-500 text-[11px]">Severity:</span>
            <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v)}>
              <SelectTrigger className="h-8 w-auto min-w-[120px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Severities</SelectItem>
                <SelectItem value="Info">Info</SelectItem>
                <SelectItem value="Warning">Warning</SelectItem>
                <SelectItem value="Error">Error</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="py-20 flex flex-col items-center justify-center text-slate-500 space-y-3 font-mono border border-slate-200">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-600" />
          <p className="text-xs font-medium">Loading operational events, please wait...</p>
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="py-16 text-center space-y-2 border border-slate-200">
          <Bell className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800 font-sans">No System Events Recorded</h3>
          <p className="text-xs text-slate-500 font-mono max-w-sm mx-auto">
            {searchTerm || severityFilter !== "ALL" || categoryFilter !== "ALL"
              ? "No system events match your selected search or filter criteria."
              : "System and operational events will stream here automatically."}
          </p>
        </Card>
      ) : (
        <div className="space-y-3 font-mono text-xs">
          {filtered.map((evt) => (
            <div
              key={evt.id}
              className={`bg-white border rounded-lg p-4 shadow-xs space-y-1.5 transition-colors ${
                evt.severity === "Warning"
                  ? "border-l-4 border-l-amber-500"
                  : evt.severity === "Error" || evt.severity === "Critical"
                  ? "border-l-4 border-l-rose-500"
                  : "border-l-4 border-l-blue-600"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      evt.severity === "Warning"
                        ? "bg-amber-100 text-amber-800"
                        : evt.severity === "Error" || evt.severity === "Critical"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {evt.category}
                  </span>
                  <strong className="text-slate-900 font-sans text-xs">{evt.title}</strong>
                  {evt.actor && (
                    <span className="text-[10px] text-slate-400 font-normal">by {evt.actor}</span>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 whitespace-nowrap">
                  {formatDateTime(evt.timestamp)}
                </span>
              </div>
              <p className="text-slate-600 text-xs font-sans leading-relaxed">{evt.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
