"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, AlertTriangle, Info, CheckCircle2, Search, Filter } from "lucide-react";
import { useAppData } from "@/lib/mock-data/store";
import { formatDateTime } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SystemEventsPage() {
  const { systemEvents } = useAppData();
  const [searchTerm, setSearchTerm] = useState("");
  const [severityFilter, setSeverityFilter] = useState("ALL");

  const filtered = systemEvents.filter((evt) => {
    const matchesSearch =
      evt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSev = severityFilter === "ALL" || evt.severity === severityFilter;
    return matchesSearch && matchesSev;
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
      </div>

      <Card className="p-3 flex items-center justify-between font-mono text-xs">
        <div className="relative w-72">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <Input
            type="text"
            placeholder="Search events..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500 text-[11px]">Severity:</span>
          <Select value={severityFilter} onValueChange={(v) => setSeverityFilter(v)}>
            <SelectTrigger className="h-7 w-auto min-w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Severities</SelectItem>
              <SelectItem value="Info">Info</SelectItem>
              <SelectItem value="Warning">Warning</SelectItem>
              <SelectItem value="Error">Error</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      <div className="space-y-3 font-mono text-xs">
        {filtered.map((evt) => (
          <div
            key={evt.id}
            className={`bg-white border rounded-lg p-4 shadow-xs space-y-1.5 transition ${
              evt.severity === "Warning"
                ? "border-l-4 border-l-amber-500"
                : evt.severity === "Error"
                ? "border-l-4 border-l-rose-500"
                : "border-l-4 border-l-blue-600"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                    evt.severity === "Warning"
                      ? "bg-amber-100 text-amber-800"
                      : evt.severity === "Error"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-blue-100 text-blue-800"
                  }`}
                >
                  {evt.category}
                </span>
                <strong className="text-slate-900 font-sans text-xs">{evt.title}</strong>
              </div>
              <span className="text-[10px] text-slate-400">{formatDateTime(evt.timestamp)}</span>
            </div>
            <p className="text-slate-600 text-xs font-sans leading-relaxed">{evt.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
