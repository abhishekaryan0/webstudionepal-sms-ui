"use client";

import React from "react";

export function DataTableLoading({ rows = 6 }: { rows?: number }) {
  return (
    <div className="p-4 space-y-2.5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-10 w-full rounded bg-slate-100 animate-pulse"
        />
      ))}
    </div>
  );
}

export function DataTableEmptyState({
  title = "No matching records found",
  description = "Try adjusting your search or filter criteria.",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="py-12 px-4 text-center">
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <p className="text-xs text-slate-500 mt-1">{description}</p>
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}
