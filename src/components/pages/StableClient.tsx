"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";
import { RefreshCw, Play, ShieldCheck, CheckCircle, Database } from "lucide-react";

export function StableClient(){
  const [status,setStatus]=useState<any>(null);
  const [readiness,setReadiness]=useState<any>(null);
  const [models,setModels]=useState<any>(null);
  const [intent,setIntent]=useState("Create a local-first AI product research tower with memory and quality gates");
  const [plan,setPlan]=useState<any>(null);
  const [run,setRun]=useState<any>(null);
  const [error,setError]=useState<string|null>(null);
  
  async function load(){
    try{ setStatus(await durableflew.stableStatus()); setReadiness(await durableflew.stableReadiness()); setModels(await durableflew.stableModels(true,false)); setError(null); }
    catch(e){ setError(String(e)); }
  }
  async function doPlan(){ try{ setPlan(await durableflew.stableIntentPlan({intent, privacy_mode:"local-first", data_classification:"confidential"})); setError(null); }catch(e){ setError(String(e)); } }
  async function doRun(){ try{ setRun(await durableflew.stableIntentRun({intent, privacy_mode:"local-first", data_classification:"confidential"})); setError(null); }catch(e){ setError(String(e)); } }
  
  useEffect(()=>{ load(); },[]);
  
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <PageHeader title="DurableMemory Stable 3.6.0" description="Ollama local-first, cloud provider catalog, memory-aware Chief Tower, intent → dynamic agents/teams/flows.">
        <div className="flex gap-3">
          <button onClick={load} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <RefreshCw size={16} /> Refresh
          </button>
          <button onClick={doPlan} className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">
            <CheckCircle size={16} /> Plan Intent
          </button>
          <button onClick={doRun} className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors">
            <Play size={16} /> Create Stable Run
          </button>
        </div>
      </PageHeader>
      
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>}
      
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><Database size={16} /><span className="text-xs font-semibold uppercase tracking-wider">Version</span></div>
          <div className="mt-2 text-3xl font-bold text-gray-900">{String(status?.version||"...")}</div>
          <div className="mt-2 text-sm text-gray-500">{String(status?.api_version||"")}</div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><CheckCircle size={16} /><span className="text-xs font-semibold uppercase tracking-wider">Readiness</span></div>
          <div className="mt-2 text-3xl font-bold text-gray-900">{readiness?.ok ? "OK" : "CHECK"}</div>
          <div className="mt-2 text-sm text-gray-500">{readiness?.checks?.length||0} checks</div>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div className="flex items-center gap-2 text-gray-500 mb-2"><ShieldCheck size={16} /><span className="text-xs font-semibold uppercase tracking-wider">Policy</span></div>
          <div className="mt-2 text-3xl font-bold text-gray-900">LOCAL FIRST</div>
          <div className="mt-2 text-sm text-gray-500 leading-relaxed">Ollama preferred for private memory and heavy RAG.</div>
        </div>
      </section>
      
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">Intent Control</h2>
        <textarea 
          value={intent} 
          onChange={e=>setIntent(e.target.value)} 
          className="min-h-[120px] w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200/50" 
        />
        <div className="mt-4 flex gap-3">
          <button onClick={doPlan} className="rounded-lg bg-gray-100 px-6 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">Plan</button>
          <button onClick={doRun} className="rounded-lg bg-black px-6 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors">Run</button>
        </div>
      </section>
      
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Plan / Status</h2>
          <JsonPanel data={plan || status} />
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Run / Readiness</h2>
          <JsonPanel data={run || readiness || models} />
        </div>
      </section>
    </div>
  );
}
