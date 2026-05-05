"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";

type LoaderKey = "teams" | "agents" | "protocols" | "skills" | "templates" | "toolbox" | "mcp" | "artifacts" | "hitl" | "audit";
const loaders: Record<LoaderKey, () => Promise<unknown>> = {
  teams: () => durableflew.teams(),
  agents: () => durableflew.agents(),
  protocols: () => durableflew.protocols(),
  skills: () => durableflew.skills(),
  templates: () => durableflew.templates(),
  toolbox: () => durableflew.toolboxManifest(),
  mcp: () => durableflew.mcpManifest(),
  artifacts: () => durableflew.artifacts(),
  hitl: () => durableflew.hitl(),
  audit: () => durableflew.audit(),
};
export function CollectionPageClient({ title, description, loaderKey }: { title: string; description: string; loaderKey: LoaderKey }) {
  const [data, setData] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  async function load() { try { setData(await loaders[loaderKey]()); setError(null); } catch (e) { setError(String(e)); } }
  useEffect(() => { load(); }, [loaderKey]);
  return <div><PageHeader title={title} description={description}><button onClick={load} className="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-black">Refresh</button></PageHeader>{error && <div className="mb-4 text-rose-200">{error}</div>}<JsonPanel data={data} /></div>;
}
