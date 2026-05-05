"use client";

import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "@/components/pages/PageHeader";
import { ServerCog, Zap, RefreshCw } from "lucide-react";

export default function AgentActionClient() {
  const [manifest, setManifest] = useState<Record<string, unknown> | null>(null);
  const [intent, setIntent] = useState("Plan a Chief Tower for a private RAG SaaS using Ollama");
  const [decision, setDecision] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try { setManifest(await durableflew.agentActionManifest()); }
    catch (e) { setError(String(e)); }
  }
  async function route() {
    setError(null);
    try { setDecision(await durableflew.agentActionRoute(intent)); }
    catch (e) { setError(String(e)); }
  }
  useEffect(() => { load(); }, []);

  const capabilities = (manifest?.capabilities as Record<string, unknown>[] | undefined) || [];

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <PageHeader title="Agent Actionability" description="Expose DurableFlew to IDE agents, ChatGPT GPT Actions, MCP clients and generic HTTP automation." />
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>}
      
      <section className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Zap size={20} className="text-blue-500" /> Intent Router
          </h2>
          <p className="mt-2 text-sm text-gray-500">Ask what an external agent wants to do. DurableFlew returns the safest capability, endpoint and risk class.</p>
          <textarea 
            value={intent} 
            onChange={(e) => setIntent(e.target.value)} 
            className="mt-4 h-32 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" 
          />
          <div className="mt-6 flex gap-3">
            <button onClick={route} className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors">
              Route Intent
            </button>
            <button onClick={load} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
              <RefreshCw size={16} /> Reload Manifest
            </button>
          </div>
        </div>
        
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col min-h-[300px]">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Routing Decision</h2>
          <div className="flex-1 overflow-auto">
             <JsonPanel data={decision || { status: "not routed yet" }} />
          </div>
        </div>
      </section>
      
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2 mb-6">
          <ServerCog size={20} className="text-purple-500" /> Capability Matrix
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {capabilities.map((cap) => (
            <div key={String(cap.id)} className="rounded-xl border border-gray-100 bg-gray-50 p-5 hover:border-gray-200 transition-colors">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-bold text-gray-900 uppercase tracking-tight">{String(cap.id)}</h3>
                <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[10px] font-bold text-gray-600 uppercase">{String(cap.risk)}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-gray-500">{String(cap.intent)}</p>
              <div className="mt-4 space-y-1.5 text-[11px] text-gray-400">
                {((cap.endpoints as string[]) || []).slice(0, 4).map((ep) => <div key={ep} className="truncate font-mono bg-white border border-gray-100 rounded px-2 py-1">{ep}</div>)}
              </div>
            </div>
          ))}
        </div>
      </section>
      
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Raw Agent Action Manifest</h2>
        <JsonPanel data={manifest || { loading: true }} />
      </div>
    </div>
  );
}
