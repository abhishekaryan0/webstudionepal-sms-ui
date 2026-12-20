"use client";

import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DataTablePageSizeProps {
  value: number;
  onChange: (limit: number) => void;
  options?: number[];
}

export function DataTablePageSize({
  value,
  onChange,
  options = [10, 25, 50, 100],
}: DataTablePageSizeProps) {
  return (
    <div className="flex items-center gap-2 text-xs text-slate-600">
      <span className="whitespace-nowrap">Rows per page:</span>
      <Select value={String(value)} onValueChange={(v) => onChange(Number(v))}>
        <SelectTrigger className="h-8 w-[72px] text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={String(opt)}>
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
