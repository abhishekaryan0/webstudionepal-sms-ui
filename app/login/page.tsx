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
  AlertCircle,
  Loader2,
  ArrowRight,
  Route,
  Zap,
  CheckCircle2,
  Gauge,
  Server,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { setSession } from "@/lib/auth";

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

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState<null | "login" | "skip">(null);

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

  function enterConsole() {
    setSession();
    router.replace("/");
    router.refresh();
  }

  function handleSubmit(e: React.FormEvent) {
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
    setTimeout(() => {
      toast.success("Signed in", { description: "Welcome back to the Switching Console." });
      enterConsole();
    }, 600);
  }

  function handleSkip() {
    setLoading("skip");
    enterConsole();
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
            All switching nodes operational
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
            routes, pricing and wallets in one place, all in real time.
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
          {/* Hidden on short screens so the page always fits in one viewport */}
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

        <div className="flex items-center gap-5 border-t border-navy-800 pt-4 font-mono text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Server className="h-3.5 w-3.5 text-blue-400" /> SMPP v3.4 · Port 2775
          </span>
          <span>HTTPS REST API</span>
          <span className="text-emerald-400">99.9% uptime SLA</span>
        </div>
      </section>

      {/* Right: sign-in */}
      {/* overflow-y-auto is only a safety net for very short windows (e.g. phone landscape) */}
      <section className="relative z-10 flex h-full flex-1 overflow-y-auto p-6">
        <div className="m-auto w-full max-w-[400px]">
          <div className="mb-6 flex justify-center lg:hidden">
            <Brand />
          </div>

          <Card className="rounded-xl border-slate-200/60 p-6 shadow-2xl shadow-black/30 sm:p-7">
            <div className="mb-5">
              <h2 className="text-xl font-bold tracking-tight text-slate-900">Sign in to your console</h2>
              <p className="mt-1 text-xs text-slate-500">
                Use your administrator credentials to manage traffic, routes and billing.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
              <div className="space-y-1.5">
                <Label htmlFor="email">Work email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    autoComplete="email"
                    autoFocus
                    className="h-10 pl-9 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0 text-[11px] font-medium"
                    onClick={() =>
                      toast.info("Password reset", {
                        description: "Contact your NOC administrator to reset your password.",
                      })
                    }
                  >
                    Forgot password?
                  </Button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-10 pl-9 pr-10 text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-slate-400 hover:bg-transparent"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="captcha">Security check</Label>
                <div className="flex items-stretch gap-2">
                  <Input
                    id="captcha"
                    type="text"
                    inputMode="numeric"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value.replace(/\D/g, ""))}
                    placeholder="Type the code"
                    maxLength={5}
                    className="h-10 min-w-0 flex-1 font-mono text-sm tracking-widest"
                  />
                  <div
                    aria-label={`Security code ${captchaCode.split("").join(" ")}`}
                    className="relative w-[104px] shrink-0 select-none overflow-hidden rounded-md border border-slate-200 bg-slate-100"
                  >
                    <div
                      className="absolute inset-0 opacity-40"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(115deg, rgba(100,116,139,0.5) 0px, rgba(100,116,139,0.5) 1px, transparent 1px, transparent 6px)",
                      }}
                    />
                    <div className="relative flex h-full items-center justify-center font-mono text-base font-bold tracking-[0.2em]">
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
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={refreshCaptcha}
                    aria-label="Generate a new code"
                    title="Generate a new code"
                    className="h-10 w-10 shrink-0"
                  >
                    <RefreshCw />
                  </Button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <Checkbox checked={remember} onCheckedChange={(v) => setRemember(v === true)} />
                Keep me signed in for 7 days
              </label>

              <Button type="submit" size="lg" disabled={busy} className="h-10 w-full">
                {loading === "login" ? (
                  <>
                    <Loader2 className="animate-spin" /> Signing in…
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight />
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
              onClick={handleSkip}
              className="h-10 w-full"
            >
              {loading === "skip" ?<Loader2 className="animate-spin" /> : null}
              Skip &amp; explore the demo
            </Button>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              No account needed. Browse the console with sample data.
            </p>
          </Card>

          <p className="mt-4 text-center font-mono text-[11px] text-slate-500">
            &copy; {new Date().getFullYear()} Sales Boostify · Protected by IP whitelisting &amp; audit logging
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
        SB
      </div>
      <div className="flex flex-col">
        <span className="flex items-center gap-1.5 font-sans text-base font-bold tracking-tight text-white">
          SALES BOOSTIFY
          <span className="rounded bg-blue-500/20 px-1 font-mono text-[9px] font-medium text-blue-300">
            NOC
          </span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wide text-slate-400">
          SMS Switching &amp; Gateway
        </span>
      </div>
    </div>
  );
}
