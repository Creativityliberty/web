"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";

export function BlueprintClient() {
  const [data, setData] = useState<unknown>(null);
  async function load() { setData(await durableflew.blueprintStatus()); }
  async function init() { setData(await durableflew.blueprintInit("DurableFlew Fullstack Console")); }
  async function validate() { setData(await durableflew.blueprintValidate()); }
  async function exportReady() { setData(await durableflew.blueprintExportReady()); }
  useEffect(() => { load(); }, []);
  return <div><PageHeader title="Blueprint Governance" description="Constitution du projet, SSOT, quality gates et context pack."><div className="flex flex-wrap gap-2"><button onClick={init} className="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-black">Init</button><button onClick={validate} className="rounded-2xl bg-white/10 px-4 py-2 text-sm font-black">Validate</button><button onClick={exportReady} className="rounded-2xl bg-white/10 px-4 py-2 text-sm font-black">Export Ready</button></div></PageHeader><JsonPanel data={data} /></div>;
}
