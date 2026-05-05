"use client";
import { useEffect, useState } from "react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { PageHeader } from "./PageHeader";

export function SettingsClient() {
  const [health, setHealth] = useState<unknown>(null);
  const [contract, setContract] = useState<unknown>(null);
  async function test() { setHealth(await durableflew.health()); setContract(await durableflew.contract()); }
  useEffect(() => { test(); }, []);
  return <div><PageHeader title="Settings" description="Connexion backend, contrat console, version runtime et configuration locale."><button onClick={test} className="rounded-2xl bg-blue-500 px-4 py-2 text-sm font-black">Test Connection</button></PageHeader><div className="grid gap-6 lg:grid-cols-2"><JsonPanel data={health}/><JsonPanel data={contract}/></div></div>;
}
