"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Bell, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export default function NotificationsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [telegramAlerts, setTelegramAlerts] = useState(true);
  const [nocEmail, setNocEmail] = useState("noc-alerts@webstudiosms.com");
  const [telegramChatId, setTelegramChatId] = useState("@webstudiosms_noc_channel");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("webstudiosms_noc_notifications_config");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.emailAlerts !== undefined) setEmailAlerts(parsed.emailAlerts);
        if (parsed.telegramAlerts !== undefined) setTelegramAlerts(parsed.telegramAlerts);
        if (parsed.nocEmail) setNocEmail(parsed.nocEmail);
        if (parsed.telegramChatId) setTelegramChatId(parsed.telegramChatId);
      }
    } catch {
      // ignore in non-browser env
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        "webstudiosms_noc_notifications_config",
        JSON.stringify({ emailAlerts, telegramAlerts, nocEmail, telegramChatId })
      );
    } catch {
      // ignore
    }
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

      <Card className="p-5 max-w-2xl font-mono text-xs">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
              <div>
                <strong className="text-slate-900 block font-sans">Email Incident Alerts</strong>
                <span className="text-[11px] text-slate-500">Send high priority emails on P1/P2 carrier issues</span>
              </div>
              <Switch
                checked={emailAlerts}
                onCheckedChange={setEmailAlerts}
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 font-sans">NOC Alert Email Address</label>
              <Input
                type="email"
                value={nocEmail}
                onChange={(e) => setNocEmail(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-md">
              <div>
                <strong className="text-slate-900 block font-sans">Telegram Bot Real-time Ticker</strong>
                <span className="text-[11px] text-slate-500">Post instant events into private NOC Telegram ops channel</span>
              </div>
              <Switch
                checked={telegramAlerts}
                onCheckedChange={setTelegramAlerts}
              />
            </div>

            <div>
              <label className="block text-slate-600 font-semibold mb-1 font-sans">Telegram Bot Channel ID</label>
              <Input
                type="text"
                value={telegramChatId}
                onChange={(e) => setTelegramChatId(e.target.value)}
                className="w-full"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-between font-sans">
            <Button
              type="button"
              onClick={handleTestAlert}
              variant="secondary" size="sm"
            >
              Send Test NOC Ping
            </Button>
            <Button
              type="submit"
            >
              Save Alert Channels
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
