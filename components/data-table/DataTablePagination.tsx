"use client";

import React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTablePageSize } from "./DataTablePageSize";
import type { PaginationMeta } from "@/hooks/use-table-query-state";

interface DataTablePaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
}

export function DataTablePagination({
  pagination,
  onPageChange,
  onLimitChange,
}: DataTablePaginationProps) {
  const { page, limit, totalRecords, totalPages, hasNextPage, hasPreviousPage } = pagination;
  const start = totalRecords === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, totalRecords);

  const pageNumbers: number[] = [];
  const delta = 2;
  for (let i = Math.max(1, page - delta); i <= Math.min(totalPages, page + delta); i += 1) {
    pageNumbers.push(i);
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 border-t border-slate-200 bg-slate-50/70 text-xs text-slate-600">
      <div className="flex items-center gap-4 flex-wrap">
        <span className="font-mono">
          Showing <strong className="text-slate-900">{start.toLocaleString()}</strong>–
          <strong className="text-slate-900">{end.toLocaleString()}</strong> of{" "}
          <strong className="text-slate-900">{totalRecords.toLocaleString()}</strong> records
        </span>
        {onLimitChange && <DataTablePageSize value={limit} onChange={onLimitChange} />}
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(1)}
          aria-label="First page"
        >
          <ChevronsLeft className="w-3.5 h-3.5" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2.5 text-xs"
          disabled={!hasPreviousPage}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeft className="w-3.5 h-3.5 mr-1" />
          Previous
        </Button>

        {pageNumbers[0] && pageNumbers[0] > 1 && (
          <span className="px-1.5 text-slate-400">...</span>
        )}

        {pageNumbers.map((p) => (
          <Button
            key={p}
            variant={p === page ? "default" : "outline"}
            size="sm"
            className="h-8 w-8 p-0 text-xs font-mono"
            onClick={() => onPageChange(p)}
          >
            {p}
          </Button>
        ))}

        {pageNumbers[pageNumbers.length - 1] && pageNumbers[pageNumbers.length - 1]! < totalPages && (
          <span className="px-1.5 text-slate-400">...</span>
        )}

        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2.5 text-xs"
          disabled={!hasNextPage}
          onClick={() => onPageChange(page + 1)}
        >
          Next
          <ChevronRight className="w-3.5 h-3.5 ml-1" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="h-8 w-8 p-0"
          disabled={!hasNextPage}
          onClick={() => onPageChange(totalPages)}
          aria-label="Last page"
        >
          <ChevronsRight className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
