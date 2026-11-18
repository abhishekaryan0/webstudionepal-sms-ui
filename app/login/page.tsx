"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  ShieldCheck,
  Radio,
  Activity,
  AlertCircle,
  Loader2,
  ArrowRight,
  Route,
  Zap,
  CheckCircle2,
  Gauge,
  KeyRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/lib/auth-context";

function generateCaptcha(): string {
  return Math.floor(10000 + Math.random() * 90000).toString();
}

const LIVE_METRICS = [
  { label: "Throughput", value: "576", unit: "msg/s", icon: Zap, tone: "text-blue-400" },
  { label: "Delivery rate", value: "99.1", unit: "%", icon: CheckCircle2, tone: "text-emerald-400" },
  { label: "SMPP binds", value: "7", unit: "active", icon: Radio, tone: "text-cyan-400" },
  { label: "Gateway latency", value: "38", unit: "ms", icon: Gauge, tone: "text-amber-400" },
];

const FEATURES = [
  {
    icon: Route,
    title: "Smart routing & failover",
    text: "Least-cost, priority and prefix rules with automatic supplier failover.",
    tone: "text-blue-400",
  },
  {
    icon: Activity,
    title: "Live delivery visibility",
    text: "Track every message from SMPP/HTTP ingress to the final carrier DLR.",
    tone: "text-emerald-400",
  },
  {
    icon: ShieldCheck,
    title: "Built-in protection",
    text: "IP whitelisting, fraud monitoring and a full admin audit trail.",
    tone: "text-indigo-400",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState<null | "login" | "skip">(null);

  useEffect(() => {
    // Generate captcha on client mount to avoid hydration mismatch
    setCaptchaCode(generateCaptcha());
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, router]);

  function refreshCaptcha() {
    setCaptchaCode(generateCaptcha());
    setCaptchaInput("");
  }

  function handleAutoFill(demoEmail = "revoxtelecome@test.com", demoPass = "RevoxAdmin@2026") {
    setEmail(demoEmail);
    setPassword(demoPass);
    setCaptchaInput(captchaCode);
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Enter your email address and password.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("That doesn't look like a valid email address.");
      return;
    }
    if (captchaInput.trim() !== captchaCode) {
      setError("The security code didn't match. We've generated a new one.");
      refreshCaptcha();
      return;
    }

    setLoading("login");
    try {
      await login(email.trim(), password.trim(), remember);
    } catch (err: any) {
      setError(err?.message || "Invalid email or password.");
      refreshCaptcha();
    } finally {
      setLoading(null);
    }
  }

  async function handleQuickDemoLogin() {
    setError("");
    setLoading("skip");
    try {
      await login("revoxtelecome@test.com", "RevoxAdmin@2026", true);
    } catch (err: any) {
      setError(err?.message || "Backend authentication server unreachable at http://localhost:5000.");
    } finally {
      setLoading(null);
    }
  }

  const busy = loading !== null;

  return (
    <div className="relative flex h-dvh overflow-hidden bg-navy-950">
      {/* Background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="pointer-events-none absolute -left-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-blue-600/25 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-8rem] right-[-6rem] h-[34rem] w-[34rem] rounded-full bg-indigo-600/20 blur-3xl" />

      {/* Left: brand & product story */}
      <section className="relative z-10 hidden h-full w-1/2 flex-col justify-between gap-6 px-12 py-8 text-slate-200 lg:flex xl:px-16 xl:py-10">
        <Brand />

        <div className="max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 font-mono text-[11px] font-medium text-blue-300">
            <span className="status-pulse-green h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Backend REST API connected (Node.js + PostgreSQL)
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight text-white xl:text-4xl">
            Route every message.
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              See every delivery.
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            The control centre for your wholesale SMS business: manage customer binds, carrier
            routes, pricing and wallets in one place, backed by a dedicated Node.js switching core.
          </p>

          {/* Live metrics */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {LIVE_METRICS.map(({ label, value, unit, icon: Icon, tone }) => (
              <div
                key={label}
                className="rounded-lg border border-navy-700/80 bg-navy-900/60 px-3.5 py-3 backdrop-blur-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                    {label}
                  </span>
                  <Icon className={`h-3.5 w-3.5 ${tone}`} />
                </div>
                <div className="mt-1.5 flex items-baseline gap-1">
                  <span className="text-xl font-bold text-white">{value}</span>
                  <span className="font-mono text-[11px] text-slate-500">{unit}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Features */}
          <ul className="mt-6 space-y-3 [@media(max-height:760px)]:hidden">
            {FEATURES.map(({ icon: Icon, title, text, tone }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-navy-700 bg-navy-800">
                  <Icon className={`h-4 w-4 ${tone}`} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-xs leading-relaxed text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <span>Revox Telecom Switching Engine</span>
          <span>&bull;</span>
          <span>Prisma ORM &bull; PostgreSQL Core</span>
        </div>
      </section>

      {/* Right: sign-in card */}
      <section className="relative z-10 flex h-full flex-1 items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-md">
          {/* Mobile brand */}
          <div className="mb-6 lg:hidden">
            <Brand />
          </div>

          <Card className="border border-navy-700/70 bg-white/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Super Admin Console
                </span>
                <button
                  type="button"
                  onClick={() => handleAutoFill()}
                  className="inline-flex items-center gap-1 font-mono text-[10px] text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <KeyRound className="h-3 w-3" /> Auto-fill Demo
                </button>
              </div>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                Sign in to Revox Telecom
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Authenticate against the Node.js backend using secure HttpOnly cookies.
              </p>
            </div>

            {error && (
              <div className="mt-4 flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <div className="flex-1 leading-snug">{error}</div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Work email</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="revoxtelecome@test.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={busy}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={busy}
                    className="pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Captcha */}
              <div className="space-y-1.5">
                <Label htmlFor="captcha">Security code</Label>
                <div className="flex items-center gap-2">
                  <div
                    aria-label={`Security code ${captchaCode}`}
                    className="flex h-9 w-28 select-none items-center justify-center rounded-md border border-navy-700 bg-navy-950 font-mono text-base font-bold tracking-widest text-cyan-300 shadow-inner"
                    style={{
                      textShadow: "0 0 8px rgba(34, 211, 238, 0.4)",
                      letterSpacing: "0.25em",
                    }}
                  >
                    {captchaCode || "•••••"}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={refreshCaptcha}
                    title="Generate new code"
                    className="h-9 w-9 shrink-0 text-slate-600 hover:text-slate-900"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                  <Input
                    id="captcha"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={5}
                    required
                    placeholder="Enter code"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value)}
                    disabled={busy}
                    className="h-9 font-mono tracking-wider"
                  />
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(Boolean(v))}
                  disabled={busy}
                />
                <label
                  htmlFor="remember"
                  className="cursor-pointer text-xs font-medium text-slate-600 select-none"
                >
                  Keep me signed in for 7 days
                </label>
              </div>

              <Button type="submit" size="lg" disabled={busy} className="h-10 w-full">
                {loading === "login" ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" /> Authenticating with Node.js…
                  </>
                ) : (
                  <>
                    Sign in to Console <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="my-4 flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">or</span>
              <Separator className="flex-1" />
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={busy}
              onClick={handleQuickDemoLogin}
              className="h-10 w-full"
            >
              {loading === "skip" ? (
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
              ) : (
                <ShieldCheck className="mr-2 h-4 w-4 text-blue-600" />
              )}
              1-Click Super Admin Login
            </Button>
            <p className="mt-2 text-center text-[11px] text-slate-500">
              Signs in as <code className="font-mono font-semibold text-slate-700">revoxtelecome@test.com</code> via the Node.js API.
            </p>
          </Card>

          <p className="mt-4 text-center font-mono text-[11px] text-slate-500">
            &copy; {new Date().getFullYear()} Revox Telecom &middot; All Rights Reserved
          </p>
        </div>
      </section>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-gradient-to-br from-blue-500 to-indigo-600 text-base font-black tracking-wider text-white shadow-md shadow-blue-500/30">
        RT
      </div>
      <div className="flex flex-col">
        <span className="flex items-center gap-1.5 font-sans text-base font-bold tracking-tight text-white">
          REVOX TELECOM
          <span className="rounded bg-blue-500/20 px-1 font-mono text-[9px] font-medium text-blue-300">
            NOC
          </span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wide text-slate-400">
          Wholesale SMS Switching &amp; Gateway
        </span>
      </div>
    </div>
  );
}
