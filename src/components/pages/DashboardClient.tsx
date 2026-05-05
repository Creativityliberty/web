"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";
import { MetricCard } from "./MetricCard";
import type { RuntimeSummary } from "@/types/durableflew";
import { RefreshCw } from "lucide-react";

export function DashboardClient() {
  const [data, setData] = useState<RuntimeSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function load() { try { setData(await durableflew.runtimeSummary()); setError(null); } catch (e) { setError(String(e)); } }
  useEffect(() => { load(); }, []);
  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="Runtime Dashboard" description="Vue globale du runtime, des runs, des modules, des artifacts et des blocages HITL.">
        <button onClick={load} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          <RefreshCw size={16} /> Refresh
        </button>
      </PageHeader>
      
      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>}
      
      <div className="grid gap-4 md:grid-cols-4">
        <MetricCard label="Runs" value={data?.runs?.count ?? "—"} hint="Total tracked runs" />
        <MetricCard label="HITL" value={data?.hitl?.count ?? "—"} hint="Human decisions" />
        <MetricCard label="Artifacts" value={data?.artifacts?.count ?? "—"} hint="Generated outputs" />
        <MetricCard label="Modules" value={data?.modules?.length ?? "—"} hint="API bridge modules" />
      </div>
      
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent runs</h2>
          <JsonPanel data={data?.runs?.recent || []} />
        </section>
        
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Runtime summary</h2>
          <JsonPanel data={data || {}} />
        </section>
      </div>
    </div>
  );
}
