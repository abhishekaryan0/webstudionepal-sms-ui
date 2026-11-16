"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  Radio,
  Activity,
  Globe,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";

function generateCaptcha(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Random code must be generated client-side only, after mount, so the
    // SSR-rendered markup and the first client render match (no hydration mismatch).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCaptchaCode(generateCaptcha());
  }, []);

  function refreshCaptcha() {
    setCaptchaCode(generateCaptcha());
    setCaptchaInput("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    if (captchaInput.trim() !== captchaCode) {
      setError("Security code does not match. Try again.");
      refreshCaptcha();
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      sessionStorage.setItem("sb_auth", "1");
      toast.success("Signed in successfully", {
        description: "Welcome back to the Switching Console.",
      });
      router.push("/");
    }, 700);
  }

  return (
    <div className="min-h-screen flex bg-navy-950 relative overflow-hidden">
      {/* Decorative background grid */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-[32rem] h-[32rem] bg-indigo-600/15 rounded-full blur-3xl" />

      {/* Left: Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative z-10 flex-col justify-between p-12 text-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black tracking-wider text-base shadow-md shadow-blue-500/20">
            SB
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-white tracking-tight text-base font-sans flex items-center gap-1.5">
              SALES BOOSTIFY
              <span className="text-[9px] px-1 py-0.2 rounded bg-blue-500/20 text-blue-300 font-mono font-medium">
                NOC
              </span>
            </span>
            <span className="text-[10px] text-slate-400 tracking-wide uppercase font-mono">
              SMS SWITCHING &amp; GATEWAY
            </span>
          </div>
        </div>

        <div className="max-w-md">
          <h1 className="text-3xl font-bold text-white tracking-tight leading-tight">
            Enterprise Wholesale SMS Switching Console
          </h1>
          <p className="text-sm text-slate-400 mt-3 leading-relaxed">
            Secure super-admin access to SMPP binds, HTTP ingress, carrier routing and
            real-time traffic operations.
          </p>

          <div className="mt-8 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-navy-800 border border-navy-700 flex items-center justify-center shrink-0">
                <Radio className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Real-time Switching</p>
                <p className="text-xs text-slate-400">SMPP &amp; HTTP protocol routing at carrier scale</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-navy-800 border border-navy-700 flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">24/7 Network Monitoring</p>
                <p className="text-xs text-slate-400">Live DLR tracking, failover &amp; health checks</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-md bg-navy-800 border border-navy-700 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Bank-grade Security</p>
                <p className="text-xs text-slate-400">IP whitelisting, audit logs &amp; fraud monitoring</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-[11px] font-mono text-slate-400 border-t border-navy-800 pt-5">
          <span className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-blue-400" /> 40+ Carrier Routes
          </span>
          <span>2.3M+ SMS/day</span>
          <span className="text-emerald-400">99.9% Uptime</span>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="flex-1 flex items-center justify-center relative z-10 p-6">
        <div className="w-full max-w-sm">
          {/* Mobile brand mark */}
          <div className="flex lg:hidden items-center gap-2.5 mb-8 justify-center">
            <div className="w-9 h-9 rounded bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-black text-sm">
              SB
            </div>
            <span className="font-bold text-white tracking-tight text-base font-sans">
              SALES BOOSTIFY
            </span>
          </div>

          <div className="bg-white rounded-xl shadow-2xl border border-slate-200/50 p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">Welcome back</h2>
              <p className="text-xs text-slate-500 mt-1 font-mono">
                Sign in to the Switching Console
              </p>
            </div>

            {error && (
              <div className="mb-4 flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium rounded-md px-3 py-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@salesboostify.com"
                    autoComplete="email"
                    className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition placeholder:text-slate-400"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full pl-9 pr-9 py-2.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Captcha */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Security Check
                </label>
                <div className="flex items-stretch gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="Enter code"
                    maxLength={5}
                    className="flex-1 min-w-0 px-3 py-2.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition placeholder:text-slate-400 tracking-widest font-mono"
                  />

                  {/* Captcha number display (right side) */}
                  <div className="relative shrink-0 w-[108px] rounded-md border border-slate-200 bg-slate-100 overflow-hidden select-none">
                    <div
                      className="absolute inset-0 opacity-40"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(115deg, rgba(100,116,139,0.5) 0px, rgba(100,116,139,0.5) 1px, transparent 1px, transparent 6px)",
                      }}
                    />
                    <div className="relative h-full flex items-center justify-center font-mono font-bold text-base tracking-[0.2em] text-slate-700">
                      {captchaCode.split("").map((digit, i) => (
                        <span
                          key={i}
                          className="inline-block"
                          style={{
                            transform: `rotate(${(i % 2 === 0 ? -1 : 1) * (6 + i * 2)}deg) translateY(${i % 2 === 0 ? -1 : 1}px)`,
                            color: i % 2 === 0 ? "#1e3a8a" : "#334155",
                          }}
                        >
                          {digit}
                        </span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={refreshCaptcha}
                    title="Generate new code"
                    className="shrink-0 w-10 flex items-center justify-center border border-slate-200 rounded-md text-slate-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Enter the digits shown on the right to verify you&apos;re human.
                </p>
              </div>

              {/* Remember / Forgot */}
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="w-3.5 h-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500/30"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => toast.info("Password reset is not available in this demo environment.")}
                  className="text-blue-600 hover:text-blue-700 font-medium"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "w-full flex items-center justify-center gap-2 py-2.5 text-sm font-semibold text-white rounded-md transition shadow-sm",
                  loading ? "bg-blue-500 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
                )}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>

            <p className="text-[11px] text-slate-400 text-center mt-6 font-mono">
              Demo environment &bull; any email/password works &mdash; just solve the security check
            </p>
          </div>

          <p className="text-center text-[11px] text-slate-500 mt-6 font-mono">
            &copy; {new Date().getFullYear()} Sales Boostify. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
