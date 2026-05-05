"use client";
import { useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";
import { Terminal, Play } from "lucide-react";

export function SandboxClient() {
  const [command, setCommand] = useState("echo hello durableflew");
  const [execute, setExecute] = useState(false);
  const [data, setData] = useState<unknown>(null);
  
  async function run() { setData(await durableflew.sandboxRun(command, execute)); }
  
  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <PageHeader title="Sandbox" description="Exécution contrôlée : dry-run par défaut, execute visible et explicite.">
        <button onClick={run} className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors">
          <Play size={16} /> Run
        </button>
      </PageHeader>
      
      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-gray-500 mb-4">
            <Terminal size={18} />
            <span className="font-semibold text-gray-900">Command</span>
          </div>
          <input 
            value={command} 
            onChange={(e) => setCommand(e.target.value)} 
            className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm text-gray-900 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-100 font-mono"
            placeholder="Enter shell command..."
          />
          <label className="mt-4 flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors">
            <input 
              type="checkbox" 
              checked={execute} 
              onChange={(e) => setExecute(e.target.checked)} 
              className="w-4 h-4 rounded border-gray-300 text-red-600 focus:ring-red-600"
            /> 
            <span className="text-sm font-medium text-gray-700">execute réellement</span>
          </label>
        </section>
        
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm flex flex-col min-h-[300px]">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Output</h2>
          <div className="flex-1 overflow-auto rounded-xl">
            <JsonPanel data={data || { status: "waiting for command" }} />
          </div>
        </section>
      </div>
    </div>
  );
}
