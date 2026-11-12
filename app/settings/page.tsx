"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Settings, CheckCircle2, RotateCw } from "lucide-react";
import { toast } from "sonner";

export default function SettingsPage() {
  const [platformName, setPlatformName] = useState("Sales Boostify");
  const [tagline, setTagline] = useState("Wholesale SMS Connectivity & Switching");
  const [dlrValidityHours, setDlrValidityHours] = useState(48);
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [autoRebalance, setAutoRebalance] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Platform settings updated successfully!");
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          Platform Operational Settings
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          General carrier switching parameters, DLR retention, billing currencies, and automated settlement cycles
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs max-w-2xl font-mono text-xs">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-slate-600 font-semibold mb-1 font-sans">Platform Brand Name</label>
            <input
              type="text"
              value={platformName}
              onChange={(e) => setPlatformName(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>

          <div>
            <label className="block text-slate-600 font-semibold mb-1 font-sans">Tagline / Mission</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded-md"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 font-semibold mb-1 font-sans">DLR Retention Validity (Hours)</label>
              <input
                type="number"
                value={dlrValidityHours}
                onChange={(e) => setDlrValidityHours(Number(e.target.value))}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-1 font-sans">Base Settlement Currency</label>
              <select
                value={defaultCurrency}
                onChange={(e) => setDefaultCurrency(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-md"
              >
                <option value="USD">USD ($)</option>
                <option value="NPR">NPR (Rs.)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
            <div>
              <strong className="text-slate-900 block font-sans">Auto-Rate Limit on Zero Balance</strong>
              <span className="text-[11px] text-slate-500">Automatically pause downstream ingress when wallet balance drops below $0</span>
            </div>
            <input
              type="checkbox"
              checked={autoRebalance}
              onChange={(e) => setAutoRebalance(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded font-sans font-semibold text-xs hover:bg-blue-700 shadow-sm"
            >
              Save Platform Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
