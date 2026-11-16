import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

const accents = {
  blue: { border: "border-l-blue-600", icon: "bg-blue-50 text-blue-600" },
  cyan: { border: "border-l-cyan-500", icon: "bg-cyan-50 text-cyan-600" },
  emerald: { border: "border-l-emerald-600", icon: "bg-emerald-50 text-emerald-600" },
  amber: { border: "border-l-amber-500", icon: "bg-amber-50 text-amber-600" },
  rose: { border: "border-l-rose-500", icon: "bg-rose-50 text-rose-600" },
  purple: { border: "border-l-purple-600", icon: "bg-purple-50 text-purple-600" },
} as const;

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
  const accent = accents[highlightColor];

  return (
    <Card
      className={cn(
        "border-l-4 p-3.5 transition-all hover:-translate-y-px hover:shadow-md",
        accent.border,
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {Icon && (
          <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-md", accent.icon)}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>

      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <span className="font-sans text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {value}
        </span>
        {badge && (
          <Badge variant="secondary" className="font-mono">
            {badge}
          </Badge>
        )}
      </div>

      {(subtitle || trend) && (
        <div className="mt-1 flex items-center justify-between font-mono text-[11px] text-slate-500">
          {subtitle && <span className="truncate">{subtitle}</span>}
          {trend && (
            <span
              className={cn(
                "ml-auto shrink-0 font-semibold",
                trend.isPositive ? "text-emerald-600" : "text-rose-600"
              )}
            >
              {trend.value}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
