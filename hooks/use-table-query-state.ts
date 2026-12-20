"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export type SortOrder = "asc" | "desc";

export interface PaginationMeta {
  page: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface UseTableQueryStateOptions {
  defaultLimit?: number;
  defaultSortBy?: string;
  defaultSortOrder?: SortOrder;
  debounceMs?: number;
  syncUrl?: boolean;
  filterKeys?: string[];
}

function readUrlState(
  defaultLimit: number,
  defaultSortBy: string,
  defaultSortOrder: SortOrder,
  filterKeys: string[],
) {
  if (typeof window === "undefined") {
    return {
      page: 1,
      limit: defaultLimit,
      search: "",
      sortBy: defaultSortBy,
      sortOrder: defaultSortOrder,
      filters: {} as Record<string, string>,
    };
  }
  const sp = new URLSearchParams(window.location.search);
  const pageRaw = Number(sp.get("page"));
  const limitRaw = Number(sp.get("limit"));
  const filters: Record<string, string> = {};
  for (const key of filterKeys) {
    const val = sp.get(key);
    if (val) filters[key] = val;
  }
  return {
    page: pageRaw > 0 ? pageRaw : 1,
    limit: [10, 25, 50, 100].includes(limitRaw) ? limitRaw : defaultLimit,
    search: sp.get("search") || "",
    sortBy: sp.get("sortBy") || defaultSortBy,
    sortOrder: (sp.get("sortOrder") === "asc" ? "asc" : defaultSortOrder) as SortOrder,
    filters,
  };
}

export function useTableQueryState(options: UseTableQueryStateOptions = {}) {
  const {
    defaultLimit = 25,
    defaultSortBy = "createdAt",
    defaultSortOrder = "desc",
    debounceMs = 450,
    syncUrl = true,
    filterKeys = [],
  } = options;

  const pathname = usePathname();
  const initial = useMemo(
    () => readUrlState(defaultLimit, defaultSortBy, defaultSortOrder, filterKeys),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const [page, setPageState] = useState<number>(initial.page);
  const [limit, setLimitState] = useState<number>(initial.limit);
  const [search, setSearchState] = useState<string>(initial.search);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initial.search);
  const [sortBy, setSortByState] = useState<string>(initial.sortBy);
  const [sortOrder, setSortOrderState] = useState<SortOrder>(initial.sortOrder);
  const [filters, setFiltersState] = useState<Record<string, string>>(initial.filters);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch((prev) => {
        if (prev !== search) {
          setPageState(1);
        }
        return search;
      });
    }, debounceMs);
    return () => clearTimeout(timer);
  }, [search, debounceMs]);

  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;
    const params = new URLSearchParams();
    if (page > 1) params.set("page", String(page));
    if (limit !== defaultLimit) params.set("limit", String(limit));
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (sortBy !== defaultSortBy) params.set("sortBy", sortBy);
    if (sortOrder !== defaultSortOrder) params.set("sortOrder", sortOrder);
    for (const [k, v] of Object.entries(filters)) {
      if (v && v !== "ALL" && v !== "all") {
        params.set(k, v);
      }
    }
    const qs = params.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    if (`${window.location.pathname}${window.location.search}` !== targetUrl) {
      window.history.replaceState(null, "", targetUrl);
    }
  }, [page, limit, debouncedSearch, sortBy, sortOrder, filters, syncUrl, pathname, defaultLimit, defaultSortBy, defaultSortOrder]);

  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;
    const onPopState = () => {
      const next = readUrlState(defaultLimit, defaultSortBy, defaultSortOrder, filterKeys);
      setPageState(next.page);
      setLimitState(next.limit);
      setSearchState(next.search);
      setDebouncedSearch(next.search);
      setSortByState(next.sortBy);
      setSortOrderState(next.sortOrder);
      setFiltersState(next.filters);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [syncUrl, defaultLimit, defaultSortBy, defaultSortOrder, filterKeys]);

  const setPage = useCallback((nextPage: number) => {
    setPageState(Math.max(1, nextPage));
  }, []);

  const setLimit = useCallback((nextLimit: number) => {
    setLimitState(nextLimit);
    setPageState(1);
  }, []);

  const setFilter = useCallback((key: string, value: string) => {
    setFiltersState((prev) => {
      if ((prev[key] || "") === value) return prev;
      const next = { ...prev };
      if (!value || value === "ALL" || value === "all") {
        delete next[key];
      } else {
        next[key] = value;
      }
      return next;
    });
    setPageState(1);
  }, []);

  const toggleSort = useCallback((column: string) => {
    setSortByState((prevSort) => {
      if (prevSort === column) {
        setSortOrderState((o) => (o === "asc" ? "desc" : "asc"));
        return prevSort;
      }
      setSortOrderState("asc");
      return column;
    });
    setPageState(1);
  }, []);

  const clearAll = useCallback(() => {
    setSearchState("");
    setDebouncedSearch("");
    setFiltersState({});
    setSortByState(defaultSortBy);
    setSortOrderState(defaultSortOrder);
    setPageState(1);
  }, [defaultSortBy, defaultSortOrder]);

  const nextAbortSignal = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    return controller.signal;
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {
      page,
      limit,
      sortBy,
      sortOrder,
    };
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    for (const [k, v] of Object.entries(filters)) {
      if (v && v !== "ALL" && v !== "all") {
        params[k] = v;
      }
    }
    return params;
  }, [page, limit, debouncedSearch, sortBy, sortOrder, filters]);

  const hasActiveFilters = Boolean(
    debouncedSearch.trim() || Object.values(filters).some((v) => v && v !== "ALL" && v !== "all"),
  );

  return {
    page,
    limit,
    search,
    debouncedSearch,
    sortBy,
    sortOrder,
    filters,
    queryParams,
    hasActiveFilters,
    setPage,
    setLimit,
    setSearch: setSearchState,
    setFilter,
    toggleSort,
    clearAll,
    nextAbortSignal,
  };
}
