"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { durableflew } from "@/lib/durableflew-client";
import { PageHeader } from "./PageHeader";
import type { Run } from "@/types/durableflew";
import { Play, PlayCircle, ExternalLink } from "lucide-react";

export function RunsClient() {
  const [runs, setRuns] = useState<Run[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  async function load() { try { setRuns(await durableflew.runs()); setError(null); } catch (e) { setError(String(e)); } }
  async function start() { await durableflew.createRun({ flow: "durableflew_console_demo", input: { message: "hello" } }); await load(); }
  async function worker() { await durableflew.workerOnce(); await load(); }
  
  useEffect(() => { load(); }, []);
  
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <PageHeader title="Runs" description="Lancer, inspecter, signaler et traiter les runs durables.">
        <div className="flex gap-3">
          <button onClick={start} className="flex items-center gap-2 rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:bg-gray-800 transition-colors">
            <Play size={16} /> New Run
          </button>
          <button onClick={worker} className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
            <PlayCircle size={16} /> Worker Once
          </button>
        </div>
      </PageHeader>
      
      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">{error}</div>}
      
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <tr>
              <th className="p-4 px-6">Run ID</th>
              <th className="p-4">Flow</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right px-6">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {runs.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-gray-500">No runs found. Start a new run to see it here.</td>
              </tr>
            ) : runs.map((run) => (
              <tr key={run.run_id} className="hover:bg-gray-50 transition-colors">
                <td className="p-4 px-6 font-mono text-xs text-gray-600">{run.run_id}</td>
                <td className="p-4 font-medium text-gray-900">{run.flow}</td>
                <td className="p-4">
                  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    run.status === 'completed' ? 'bg-emerald-100 text-emerald-800' :
                    run.status === 'failed' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {run.status}
                  </span>
                </td>
                <td className="p-4 px-6 text-right">
                  <Link className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800 transition-colors" href={`/runs/${run.run_id}`}>
                    Open <ExternalLink size={14} />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
