"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";

export function RunDetailClient({ runId }: { runId: string }) {
  const [data, setData] = useState<unknown>(null);
  async function load() { setData(await durableflew.runSnapshot(runId)); }
  async function signal() { await durableflew.sendSignal(runId, { signal_name: "ui.note", payload: { message: "Signal depuis la console" }}); await load(); }
  useEffect(() => { load(); }, [runId]);
  return <div><PageHeader title="Run Timeline" description={`Inspection du run ${runId}`}><button onClick={signal} className="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-black">Send Signal</button></PageHeader><JsonPanel data={data} /></div>;
}
