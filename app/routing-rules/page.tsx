"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RoutingRulesPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/routing");
  }, [router]);

  return (
    <div className="flex h-64 flex-col items-center justify-center space-y-3 font-mono text-sm text-slate-500">
      <div className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-blue-600" />
      <p>Redirecting to Centralized Routing Management...</p>
    </div>
  );
}
