"use client";
import { useEffect, useMemo, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";

type Provider = { id: string; name: string; kind: string; default_model?: string; supports_embeddings?: boolean; supports_tools?: boolean; models?: any[]; notes?: string };

export function ProvidersClient(){
  const [catalog, setCatalog] = useState<any>(null);
  const [selectedProvider, setSelectedProvider] = useState("ollama");
  const [task, setTask] = useState("rag heavy local private data");
  const [privacyMode, setPrivacyMode] = useState("local-first");
  const [dataClass, setDataClass] = useState("confidential");
  const [decision, setDecision] = useState<any>(null);
  const [modelList, setModelList] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  async function load(){
    try { setCatalog(await durableflew.providerCatalog(true, false)); setError(null); }
    catch(e){ setError(String(e)); }
  }
  async function discover(provider = selectedProvider){
    try { setModelList(await durableflew.providerModels(provider, true)); setError(null); }
    catch(e){ setError(String(e)); }
  }
  async function route(){
    try {
      setDecision(await durableflew.routeModel({ task, privacy_mode: privacyMode, data_classification: dataClass, preferred_provider: selectedProvider || undefined }));
      setError(null);
    } catch(e){ setError(String(e)); }
  }
  useEffect(()=>{ load(); }, []);
  const providers: Provider[] = useMemo(()=> catalog?.providers || [], [catalog]);

  return <div className="space-y-6">
    <PageHeader title="Providers & Model Router" description="Ollama local-first, cloud providers optionnels, découverte des modèles et routage intelligent.">
      <button onClick={load} className="rounded-2xl border border-white/10 px-4 py-2 text-sm font-black">Refresh</button>
      <button onClick={route} className="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-black text-white">Route Task</button>
    </PageHeader>
    {error && <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-rose-100">{error}</div>}

    <section className="grid gap-4 lg:grid-cols-3">
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-1">
        <h2 className="mb-4 text-sm font-black uppercase tracking-widest text-slate-300">Provider Registry</h2>
        <div className="space-y-3">
          {providers.map((p)=> <button key={p.id} onClick={()=>{ setSelectedProvider(p.id); discover(p.id); }} className={`w-full rounded-2xl border p-4 text-left transition ${selectedProvider===p.id ? "border-blue-400 bg-blue-500/10" : "border-white/10 bg-black/10 hover:border-blue-400/50"}`}>
            <div className="flex items-center justify-between gap-3"><span className="font-black">{p.name}</span><span className="rounded-full bg-white/10 px-2 py-1 text-[10px] uppercase">{p.kind}</span></div>
            <div className="mt-2 text-xs text-slate-400">Default: {p.default_model || "auto"}</div>
            <div className="mt-2 flex gap-2 text-[10px] uppercase text-slate-400">{p.supports_embeddings && <span>embeddings</span>}{p.supports_tools && <span>tools</span>}</div>
          </button>)}
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 lg:col-span-2">
        <h2 className="mb-4 text-sm font-black uppercase tracking-widest text-slate-300">Routing Sandbox</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="space-y-2"><span className="text-xs font-bold text-slate-400">Task</span><input value={task} onChange={e=>setTask(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm" /></label>
          <label className="space-y-2"><span className="text-xs font-bold text-slate-400">Privacy</span><select value={privacyMode} onChange={e=>setPrivacyMode(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm"><option>local-first</option><option>balanced</option><option>cloud-allowed</option></select></label>
          <label className="space-y-2"><span className="text-xs font-bold text-slate-400">Data class</span><select value={dataClass} onChange={e=>setDataClass(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm"><option>public</option><option>internal</option><option>confidential</option><option>secret</option></select></label>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={()=>discover()} className="rounded-2xl border border-white/10 px-4 py-2 text-sm font-black">Discover Models</button>
          <button onClick={route} className="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-black text-white">Get Route Decision</button>
        </div>
        {decision && <div className="mt-5 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4">
          <div className="text-xs font-black uppercase tracking-widest text-emerald-200">Selected route</div>
          <div className="mt-1 text-2xl font-black">{decision.provider} / {decision.model}</div>
          <div className="mt-2 text-sm text-slate-300">{decision.reason}</div>
        </div>}
      </div>
    </section>

    <section className="grid gap-4 lg:grid-cols-2">
      <div><h3 className="mb-2 text-sm font-black uppercase tracking-widest text-slate-400">Discovered / Static Models</h3><JsonPanel data={modelList || catalog?.discovered || catalog?.models || null} /></div>
      <div><h3 className="mb-2 text-sm font-black uppercase tracking-widest text-slate-400">Full Catalog</h3><JsonPanel data={catalog} /></div>
    </section>
  </div>
}
