"use client";
import { useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";
import { Send, Play, CheckCircle } from "lucide-react";

export function TowerClient() {
  const [intent, setIntent] = useState("Créer une app SaaS IA avec RAG, sécurité, sandbox et console Next.js");
  const [plan, setPlan] = useState<Record<string, unknown> | null>(null);
  const [report, setReport] = useState<Record<string, unknown> | null>(null);

  async function planTower() { const res = await durableflew.planTower(intent); setPlan(res.plan); setReport(null); }
  async function simulate() { const res = await durableflew.simulateTower(plan ? { plan } : { intent }); setReport(res); }
  async function run() { const res = await durableflew.runTower(plan ? { plan } : { intent }); setReport(res); }

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="Chief Tower" description="Planification dynamique multi-team : ChiefTower → TeamBlueprints → T2T/C2T → artifacts.">
        <div className="flex gap-3">
          <button onClick={planTower} className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">
            <CheckCircle size={16} /> Planifier
          </button>
          <button onClick={simulate} className="flex items-center gap-2 rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors">
            <Play size={16} /> Simuler
          </button>
          <button onClick={run} className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors">
            <Send size={16} /> Run Tower
          </button>
        </div>
      </PageHeader>
      
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <label className="text-xs font-semibold uppercase tracking-wider text-gray-500">Intent</label>
          <textarea 
            value={intent} 
            onChange={(e) => setIntent(e.target.value)} 
            className="mt-3 h-48 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-900 focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-200/50" 
            placeholder="Describe your intent here..."
          />
          <div className="mt-4 text-xs text-gray-400 leading-relaxed">
            Les actions tapent <code>/tower/plan</code>, <code>/tower/simulate</code> et <code>/tower/run</code>.
          </div>
        </section>
        
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col min-h-[400px]">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Plan / Report</h2>
          <div className="flex-1 overflow-auto rounded-xl">
            <JsonPanel data={report || plan || { status: "waiting", message: "Ready for input" }} />
          </div>
        </section>
      </div>
    </div>
  );
}
