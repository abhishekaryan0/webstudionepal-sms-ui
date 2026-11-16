import React from "react";
import { Badge, type BadgeProps } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: "sm" | "md";
}

type Tone = NonNullable<BadgeProps["variant"]>;

const TONES: Array<[Tone, string[]]> = [
  ["success", ["DELIVRD", "ACTIVE", "BOUND", "CONNECTED", "HEALTHY", "PAID", "SUCCESS"]],
  ["warning", ["PENDING", "BUFFERED", "IDLE", "TESTING", "LOW BALANCE"]],
  ["danger", ["UNDELIV", "REJECTD", "EXPIRED", "SUSPENDED", "DISCONNECTED", "FAILED", "OVERDUE", "BLOCKED", "REVOKED", "DEGRADED"]],
  ["info", ["ACCEPTED", "SUBMITTED"]],
  ["purple", ["RATE LIMITED", "MAINTENANCE", "FLAGGED", "INVESTIGATING"]],
];

const DOT: Partial<Record<Tone, string>> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  info: "bg-blue-500",
  purple: "bg-purple-500",
  secondary: "bg-slate-400",
};

export function StatusBadge({ status, className, size = "sm" }: StatusBadgeProps) {
  const norm = (status || "").toUpperCase();
  const tone: Tone = TONES.find(([, list]) => list.includes(norm))?.[0] ?? "secondary";

  return (
    <Badge
      variant={tone}
      className={cn(
        "font-mono font-medium uppercase tracking-wider",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT[tone])} />
      {status}
    </Badge>
  );
}
