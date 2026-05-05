import { RunDetailClient } from "@/components/pages/RunDetailClient";
export default async function Page({ params }: { params: Promise<{ runId: string }> }){ const { runId } = await params; return <RunDetailClient runId={runId}/>; }
