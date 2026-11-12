import React from "react";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: string;
  className?: string;
  size?: "sm" | "md";
}

export function StatusBadge({ status, className, size = "sm" }: StatusBadgeProps) {
  const norm = (status || "").toUpperCase();

  let colorClasses = "bg-slate-100 text-slate-700 border-slate-200";

  if (["DELIVRD", "ACTIVE", "BOUND", "CONNECTED", "HEALTHY", "PAID", "SUCCESS"].includes(norm)) {
    colorClasses = "bg-emerald-50 text-emerald-700 border-emerald-200";
  } else if (["PENDING", "BUFFERED", "IDLE", "TESTING", "LOW BALANCE"].includes(norm)) {
    colorClasses = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (["UNDELIV", "REJECTD", "EXPIRED", "SUSPENDED", "DISCONNECTED", "FAILED", "OVERDUE", "BLOCKED", "REVOKED", "DEGRADED"].includes(norm)) {
    colorClasses = "bg-rose-50 text-rose-700 border-rose-200";
  } else if (["ACCEPTED", "SUBMITTED"].includes(norm)) {
    colorClasses = "bg-blue-50 text-blue-700 border-blue-200";
  } else if (["RATE LIMITED", "MAINTENANCE", "FLAGGED", "INVESTIGATING"].includes(norm)) {
    colorClasses = "bg-purple-50 text-purple-700 border-purple-200";
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono font-medium border rounded-md uppercase tracking-wider",
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-2.5 py-1",
        colorClasses,
        className
      )}
    >
      <span
        className={cn(
          "w-1.5 h-1.5 rounded-full shrink-0",
          ["DELIVRD", "ACTIVE", "BOUND", "CONNECTED", "HEALTHY", "PAID", "SUCCESS"].includes(norm)
            ? "bg-emerald-500"
            : ["PENDING", "BUFFERED", "IDLE", "TESTING"].includes(norm)
            ? "bg-amber-500"
            : ["UNDELIV", "REJECTD", "EXPIRED", "SUSPENDED", "DISCONNECTED", "FAILED", "OVERDUE"].includes(norm)
            ? "bg-rose-500"
            : "bg-blue-500"
        )}
      />
      {status}
    </span>
  );
}
