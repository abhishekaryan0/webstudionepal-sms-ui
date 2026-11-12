"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Bell, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function NotificationsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [telegramAlerts, setTelegramAlerts] = useState(true);
  const [nocEmail, setNocEmail] = useState("noc-alerts@salesboostify.com");
  const [telegramChatId, setTelegramChatId] = useState("@salesboostify_noc_channel");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Notification webhooks and NOC channels saved!");
  };

  const handleTestAlert = () => {
    toast.info("Dispatched test notification to NOC channels: Email & Telegram");
  };

  return (
    <div className="space-y-5">
      <div className="border-b border-slate-200 pb-3">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          NOC Alerts & Critical Incident Notifications
        </h1>
        <p className="text-xs text-slate-500 font-mono mt-0.5">
          Configure real-time notifications for SMPP bind drops, supplier timeouts, circuit breaks, and low carrier balances
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs max-w-2xl font-mono text-xs">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
              <div>
                <strong className="text-slate-900 block font-sans">Email Incident Alerts</strong>
                <span className="text-[11px] text-slate-500">Send high priority emails on P1/P2 carrier issues</span>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 font-sans">NOC Alert Email Address</label>
              <input
                type="email"
                value={nocEmail}
                onChange={(e) => setNocEmail(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
              <div>
                <strong className="text-slate-900 block font-sans">Telegram Bot Real-time Ticker</strong>
                <span className="text-[11px] text-slate-500">Post instant events into private NOC Telegram ops channel</span>
              </div>
              <input
                type="checkbox"
                checked={telegramAlerts}
                onChange={(e) => setTelegramAlerts(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 font-sans">Telegram Bot Channel ID</label>
              <input
                type="text"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded-md"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between font-sans">
            <button
              type="button"
              onClick={handleTestAlert}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold"
            >
              Send Test NOC Ping
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded text-xs font-semibold hover:bg-blue-700 shadow-sm"
            >
              Save Alert Channels
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
