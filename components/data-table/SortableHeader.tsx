"use client";

import React from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import type { SortOrder } from "@/hooks/use-table-query-state";

interface SortableHeaderProps {
  label: string;
  column: string;
  sortBy: string;
  sortOrder: SortOrder;
  onSort: (column: string) => void;
  className?: string;
}

export function SortableHeader({
  label,
  column,
  sortBy,
  sortOrder,
  onSort,
  className = "",
}: SortableHeaderProps) {
  const active = sortBy === column;
  return (
    <button
      type="button"
      onClick={() => onSort(column)}
      className={`inline-flex items-center gap-1 font-semibold hover:text-slate-900 transition-colors ${
        active ? "text-blue-700" : "text-slate-600"
      } ${className}`}
    >
      <span>{label}</span>
      {active ? (
        sortOrder === "asc" ? (
          <ArrowUp className="w-3 h-3" />
        ) : (
          <ArrowDown className="w-3 h-3" />
        )
      ) : (
        <ArrowUpDown className="w-3 h-3 opacity-40" />
      )}
    </button>
  );
}
