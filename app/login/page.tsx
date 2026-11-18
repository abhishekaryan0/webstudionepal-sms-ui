"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/lib/auth-context";

// Production carrier metrics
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
    text: "Least-cost, priority and prefix rules with automatic carrier failover.",
    tone: "text-blue-400",
  },
  {
    icon: Activity,
    title: "Live delivery visibility",
    text: "Track every message from SMPP/HTTP ingress to final carrier DLR receipt.",
    tone: "text-emerald-400",
  },
  {
    icon: ShieldCheck,
    title: "Carrier-grade protection",
    text: "Strict IP access control, fraud rate monitoring, and encrypted audit trails.",
    tone: "text-indigo-400",
  },
];

// Confusing characters (0, O, 1, I) removed for readability
const CAPTCHA_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

function generateCaptchaCode(length = 5): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    result += CAPTCHA_CHARS.charAt(Math.floor(Math.random() * CAPTCHA_CHARS.length));
  }
  return result;
}

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const [captchaCode, setCaptchaCode] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Draw distorted visual CAPTCHA on canvas
  const drawCaptcha = useCallback((code: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // 1. Dark textured gradient background
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#0b1329");
    bgGrad.addColorStop(0.5, "#0f172a");
    bgGrad.addColorStop(1, "#1e293b");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Background interference noise dots
    for (let i = 0; i < 45; i++) {
      ctx.beginPath();
      ctx.arc(
        Math.random() * w,
        Math.random() * h,
        Math.random() * 1.5 + 0.5,
        0,
        Math.PI * 2
      );
      const dotColors = ["#38bdf8", "#818cf8", "#4ade80", "#fb7185", "#facc15", "#94a3b8"];
      ctx.fillStyle = dotColors[Math.floor(Math.random() * dotColors.length)];
      ctx.globalAlpha = Math.random() * 0.4 + 0.2;
      ctx.fill();
    }

    // 3. Wavy background interference lines
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * (w * 0.2), Math.random() * h);
      ctx.bezierCurveTo(
        Math.random() * w,
        Math.random() * h,
        Math.random() * w,
        Math.random() * h,
        w - Math.random() * (w * 0.2),
        Math.random() * h
      );
      const lineColors = ["#38bdf8", "#a855f7", "#ec4899", "#10b981", "#64748b"];
      ctx.strokeStyle = lineColors[i % lineColors.length];
      ctx.lineWidth = Math.random() * 1.2 + 0.8;
      ctx.globalAlpha = Math.random() * 0.35 + 0.25;
      ctx.stroke();
    }

    // 4. Draw each character with distortion (rotation, font, color, y-jitter)
    const charFonts = [
      'bold 22px "Courier New", monospace',
      'bold 24px "Trebuchet MS", sans-serif',
      'bold 23px "Georgia", serif',
      'bold 24px "Arial Black", sans-serif',
      'bold 22px "Verdana", sans-serif',
    ];
    const textColors = ["#38bdf8", "#67e8f9", "#34d399", "#fbbf24", "#e879f9", "#f43f5e"];

    const step = (w - 20) / code.length;
    for (let i = 0; i < code.length; i++) {
      const char = code[i];
      ctx.save();
      ctx.globalAlpha = 1;

      const charX = 14 + i * step;
      const charY = h / 2 + (Math.random() * 6 - 3);

      ctx.translate(charX, charY);
      const angle = (Math.random() - 0.5) * 0.45; // -13deg to +13deg
      ctx.rotate(angle);

      ctx.font = charFonts[i % charFonts.length];
      ctx.fillStyle = textColors[i % textColors.length];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      // Shadow for subtle 3D distortion
      ctx.shadowColor = "rgba(0, 0, 0, 0.7)";
      ctx.shadowBlur = 3;
      ctx.shadowOffsetX = 1.5;
      ctx.shadowOffsetY = 1.5;

      ctx.fillText(char, 0, 0);
      ctx.restore();
    }

    // 5. Strike-through wave line across characters
    ctx.beginPath();
    ctx.moveTo(2, h * (0.35 + Math.random() * 0.3));
    ctx.bezierCurveTo(
      w * 0.3,
      Math.random() * h,
      w * 0.7,
      Math.random() * h,
      w - 2,
      h * (0.35 + Math.random() * 0.3)
    );
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.55;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }, []);

  const refreshCaptcha = useCallback(() => {
    const newCode = generateCaptchaCode(5);
    setCaptchaCode(newCode);
    setCaptchaInput("");
    // Redraw on next frame
    requestAnimationFrame(() => drawCaptcha(newCode));
  }, [drawCaptcha]);

  useEffect(() => {
    // Generate and draw captcha on client mount
    refreshCaptcha();
  }, [refreshCaptcha]);

  useEffect(() => {
    if (isAuthenticated) {
      if (typeof window !== "undefined") {
        window.location.href = "/";
      } else {
        router.replace("/");
      }
    }
  }, [isAuthenticated, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your work email and password.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError("Please enter a valid work email address.");
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setError("Security code verification failed. Please enter the characters shown in the image.");
      refreshCaptcha();
      return;
    }

    setLoading(true);
    try {
      await login(email.trim(), password.trim(), remember);
    } catch (err: any) {
      setError(err?.message || "Invalid credentials. Please verify your email and password.");
      refreshCaptcha();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex h-dvh overflow-hidden bg-navy-950">
      {/* Background Mesh */}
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

      {/* Left: Brand & Carrier Platform Overview */}
      <section className="relative z-10 hidden h-full w-1/2 flex-col justify-between gap-6 px-12 py-8 text-slate-200 lg:flex xl:px-16 xl:py-10">
        <Brand />

        <div className="max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 font-mono text-[11px] font-medium text-blue-300">
            <span className="status-pulse-green h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Carrier Switching Core Active &bull; Tier-1 Network
          </span>

          <h1 className="mt-4 text-3xl font-bold leading-[1.1] tracking-tight text-white xl:text-4xl">
            Route every message.
            <br />
            <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">
              See every delivery.
            </span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            The mission-critical control center for wholesale telecom operations: manage customer binds,
            carrier routes, rate decks, and credit balances across high-throughput switching nodes.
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
          <span>Revox Telecom Wholesale Network</span>
          <span>&bull;</span>
          <span>Carrier Grade SMS Switching &bull; NOC Operations</span>
        </div>
      </section>

      {/* Right: Sign-in Card */}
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
                <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                  NOC Portal v2.6
                </span>
              </div>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900">
                Sign in to Revox Telecom
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter your authorized credentials to access the carrier switching console.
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
                    placeholder="admin@revoxtelecom.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={loading}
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
                    placeholder="Enter account password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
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

              {/* Hard Visual Security Challenge (Distorted Canvas CAPTCHA) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="captcha">Security code</Label>
                  <span className="text-[10px] text-slate-400 font-mono">Case-insensitive</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative shrink-0 overflow-hidden rounded border border-slate-700 shadow-inner">
                    <canvas
                      ref={canvasRef}
                      width={132}
                      height={36}
                      onClick={refreshCaptcha}
                      title="Click image to reload security code"
                      className="block cursor-pointer select-none"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={refreshCaptcha}
                    title="Generate new security code"
                    className="h-9 w-9 shrink-0 text-slate-600 hover:text-slate-900 border-slate-300"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                  </Button>
                  <Input
                    id="captcha"
                    type="text"
                    maxLength={5}
                    required
                    placeholder="Enter code"
                    value={captchaInput}
                    onChange={(e) => setCaptchaInput(e.target.value.toUpperCase())}
                    disabled={loading}
                    className="h-9 font-mono uppercase tracking-widest text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:font-sans"
                  />
                </div>
              </div>

              {/* Remember me */}
              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id="remember"
                  checked={remember}
                  onCheckedChange={(v) => setRemember(Boolean(v))}
                  disabled={loading}
                />
                <label
                  htmlFor="remember"
                  className="cursor-pointer text-xs font-medium text-slate-600 select-none"
                >
                  Keep me signed in for 7 days
                </label>
              </div>

              <Button type="submit" size="lg" disabled={loading} className="h-10 w-full">
                {loading ? (
                  <>
                    <Loader2 className="animate-spin mr-2 h-4 w-4" /> Authenticating, please wait…
                  </>
                ) : (
                  <>
                    Sign in to Console <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] font-mono text-slate-500">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
              <span>Encrypted Carrier Management Session</span>
            </div>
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
