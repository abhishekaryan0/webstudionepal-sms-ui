import React from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ElementType;
  badge?: string;
  trend?: {
    value: string;
    isPositive?: boolean;
  };
  highlightColor?: "blue" | "emerald" | "amber" | "rose" | "purple" | "cyan";
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  trend,
  highlightColor = "blue",
  className,
}: StatCardProps) {
  const borderHighlight = {
    blue: "border-l-blue-600",
    cyan: "border-l-cyan-500",
    emerald: "border-l-emerald-600",
    amber: "border-l-amber-500",
    rose: "border-l-rose-500",
    purple: "border-l-purple-600",
  }[highlightColor];

  return (
    <div
      className={cn(
        "bg-white border border-slate-200 rounded-lg p-3.5 shadow-sm border-l-4 transition hover:border-slate-300",
        borderHighlight,
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 font-mono truncate">
          {title}
        </span>
        {Icon && <Icon className="w-4 h-4 text-slate-400 shrink-0" />}
      </div>

      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <span className="text-xl md:text-2xl font-bold text-slate-900 font-sans tracking-tight">
          {value}
        </span>
        {badge && (
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
            {badge}
          </span>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 font-mono">
          {subtitle && <span className="truncate">{subtitle}</span>}
          {trend && (
            <span
              className={cn(
                "font-semibold ml-auto shrink-0",
                trend.isPositive ? "text-emerald-600" : "text-rose-600"
              )}
            >
              {trend.value}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
