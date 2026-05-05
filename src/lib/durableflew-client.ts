import type { RuntimeSummary, Run, Artifact, TowerPlanResponse } from "@/types/durableflew";

export class DurableFlewClient {
  baseUrl: string;
  constructor(baseUrl = process.env.NEXT_PUBLIC_DURABLEFLEW_API_URL || "http://localhost:8000") {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async request<T>(path: string, init?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: { "content-type": "application/json", ...(init?.headers || {}) },
      cache: "no-store",
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`${res.status} ${res.statusText}: ${text}`);
    }
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) return (await res.json()) as T;
    return (await res.text()) as T;
  }

  get<T>(path: string) { return this.request<T>(path); }
  post<T>(path: string, body: unknown = {}) { return this.request<T>(path, { method: "POST", body: JSON.stringify(body) }); }

  stableStatus() { return this.get<Record<string, unknown>>("/stable/status"); }
  stableReadiness() { return this.get<Record<string, unknown>>("/stable/readiness"); }
  stableModels(discoverOllama = true, discoverCloud = false) { return this.get<Record<string, unknown>>(`/stable/models?discover_ollama=${discoverOllama}&discover_cloud=${discoverCloud}`); }
  stableIntentPlan(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/stable/intent/plan", payload); }
  stableIntentRun(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/stable/intent/run", payload); }

  health() { return this.get<Record<string, unknown>>("/health"); }
  contract() { return this.get<Record<string, unknown>>("/console/contract"); }
  views() { return this.get<Record<string, unknown>[]>("/console/views"); }
  runtimeSummary() { return this.get<RuntimeSummary>("/console/runtime/summary"); }
  mock(view: string) { return this.get<Record<string, unknown>>(`/console/mock/${view}`); }

  runs() { return this.get<Run[]>("/runs"); }
  createRun(input: Record<string, unknown>) { return this.post<{run_id: string; run: Run}>("/runs", input); }
  getRun(runId: string) { return this.get<Run>(`/runs/${runId}`); }
  runSnapshot(runId: string) { return this.get<Record<string, unknown>>(`/console/runs/${runId}/snapshot`); }
  sendSignal(runId: string, payload: Record<string, unknown>) { return this.post(`/runs/${runId}/signal`, payload); }
  workerOnce() { return this.post<{processed: number}>("/worker/once", {}); }
  workerUntilIdle() { return this.post<{processed: number}>("/worker/until-idle", {}); }

  planTower(intent: string) { return this.post<TowerPlanResponse>("/tower/plan", { intent }); }
  simulateTower(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/tower/simulate", payload); }
  runTower(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/tower/run", payload); }
  towerGraph(intent?: string) { return this.get<Record<string, unknown>>(`/tower/graph${intent ? `?intent=${encodeURIComponent(intent)}` : ""}`); }

  blueprintStatus() { return this.get<Record<string, unknown>>("/blueprint/status"); }
  blueprintInit(project_name: string) { return this.post("/blueprint/init", { project_name }); }
  blueprintValidate() { return this.post("/blueprint/validate", {}); }
  blueprintExportReady() { return this.post("/blueprint/export-ready", {}); }
  blueprintContextPack() { return this.post("/blueprint/context-pack", {}); }

  artifacts() { return this.get<Artifact[]>("/artifacts"); }
  hitl() { return this.get<Record<string, unknown>[]>("/hitl"); }
  answerHitl(id: string, answer: Record<string, unknown>) { return this.post(`/hitl/${id}/answer`, answer); }

  teams() { return this.get<Record<string, unknown>[]>("/teams"); }
  agents() { return this.get<Record<string, unknown>[]>("/agents"); }
  protocols() { return this.get<Record<string, unknown>>("/protocols"); }
  skills() { return this.get<Record<string, unknown>[]>("/skills"); }
  templates() { return this.get<Record<string, unknown>[]>("/templates"); }
  toolboxManifest() { return this.get<Record<string, unknown>>("/toolbox/manifest"); }
  mcpManifest() { return this.get<Record<string, unknown>>("/mcp/manifest"); }
  providers() { return this.get<Record<string, unknown>[]>("/providers"); }
  providerCatalog(discoverOllama = true, discoverCloud = false) { return this.get<Record<string, unknown>>(`/providers/catalog?discover_ollama=${discoverOllama}&discover_cloud=${discoverCloud}`); }
  providerModels(provider: string, discover = true) { return this.get<Record<string, unknown>>(`/providers/${provider}/models?discover=${discover}`); }
  routeModel(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/providers/route", payload); }
  providerChat(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/providers/chat", payload); }

  memoryStatus() { return this.get<Record<string, unknown>>("/memory/status"); }
  memorySearch(query: string, limit = 10, filters: Record<string, unknown> = {}) {
    const params = new URLSearchParams({ q: query, limit: String(limit) });
    Object.entries(filters).forEach(([key, value]) => { if (value !== undefined && value !== null && String(value).trim()) params.set(key, String(value)); });
    return this.get<Record<string, unknown>>(`/memory/search?${params.toString()}`);
  }
  memoryDecisions(status?: string, limit = 50) {
    const params = new URLSearchParams({ limit: String(limit) });
    if (status) params.set("status", status);
    return this.get<Record<string, unknown>>(`/memory/decisions?${params.toString()}`);
  }
  memoryIngest(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/ingest", payload); }
  memoryWakeUp(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/wake-up", payload); }
  memoryExport(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/export", payload); }
  memoryGraphBuild(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/graph/build", payload); }
  memoryGraphSummary() { return this.get<Record<string, unknown>>("/memory/graph/summary"); }
  memoryGraphQuery(query: string, limit = 25, filters: Record<string, unknown> = {}) {
    const params = new URLSearchParams({ q: query, limit: String(limit) });
    Object.entries(filters).forEach(([key, value]) => { if (value !== undefined && value !== null && String(value).trim()) params.set(key, String(value)); });
    return this.get<Record<string, unknown>>(`/memory/graph/query?${params.toString()}`);
  }
  memoryGraphSupersede(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/memory/graph/supersede", payload); }
  memoryMcpManifest() { return this.get<Record<string, unknown>>("/memory/mcp/manifest"); }
  memoryMcpCall(tool_name: string, payload: Record<string, unknown> = {}, dry_run = false) { return this.post<Record<string, unknown>>("/memory/mcp/call", { tool_name, payload, dry_run }); }
  memoryMcpAudit(limit = 50) { return this.get<Record<string, unknown>>(`/memory/mcp/audit?limit=${limit}`); }

  memoryCaptureStatus() { return this.get<Record<string, unknown>>("/memory/capture/status"); }
  memoryCaptureEvents(limit = 50, filters: Record<string, unknown> = {}) {
    const params = new URLSearchParams({ limit: String(limit) });
    Object.entries(filters).forEach(([key, value]) => { if (value !== undefined && value !== null && String(value).trim()) params.set(key, String(value)); });
    return this.get<Record<string, unknown>>(`/memory/capture/events?${params.toString()}`);
  }
  memoryCaptureEvent(event: Record<string, unknown>, policy: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/capture/event", { event, policy }); }
  memoryCaptureSweep(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/capture/sweep", payload); }



  memoryQualityStatus() { return this.get<Record<string, unknown>>("/memory/quality/status"); }
  memoryQualityScan(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/quality/scan", payload); }
  memoryQualityItems(stalenessStatus?: string, trustLevel?: string, maxTrust?: number, warning?: string, limit = 100) { const params = new URLSearchParams(); if (stalenessStatus) params.set("staleness_status", stalenessStatus); if (trustLevel) params.set("trust_level", trustLevel); if (typeof maxTrust === "number") params.set("max_trust", String(maxTrust)); if (warning) params.set("warning", warning); params.set("limit", String(limit)); return this.get<Record<string, unknown>>(`/memory/quality/items?${params.toString()}`); }
  memoryTrustScore(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/memory/trust/score", payload); }
  memoryMarkStale(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/memory/staleness/mark", payload); }
  memoryStalenessReport(thresholdDays = 120, limit = 100) { return this.get<Record<string, unknown>>(`/memory/staleness/report?threshold_days=${thresholdDays}&limit=${limit}`); }

  memoryDedupStatus() { return this.get<Record<string, unknown>>("/memory/dedup/status"); }
  memoryDedupScan(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/dedup/scan", payload); }
  memoryReviewQueue(status = "pending", issueType?: string, limit = 100) {
    const params = new URLSearchParams({ status, limit: String(limit) });
    if (issueType) params.set("issue_type", issueType);
    return this.get<Record<string, unknown>>(`/memory/review/queue?${params.toString()}`);
  }
  memoryReviewResolve(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/memory/review/resolve", payload); }
  memorySourcesReconcile(payload: Record<string, unknown> = {}) { return this.post<Record<string, unknown>>("/memory/sources/reconcile", payload); }

  memoryImporterFormats() { return this.get<Record<string, unknown>>("/memory/importers/formats"); }
  memoryImportPreview(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/memory/importers/preview", payload); }
  memoryImportRun(payload: Record<string, unknown>) { return this.post<Record<string, unknown>>("/memory/importers/run", payload); }

  audit() { return this.get<Record<string, unknown>[]>("/audit"); }
  agentActionManifest() { return this.get<Record<string, unknown>>("/agent-action/manifest"); }
  agentActionRoute(intent: string) { return this.post<Record<string, unknown>>("/agent-action/route", { intent }); }
  agentActionOpenAPI() { return this.get<Record<string, unknown>>("/agent-action/openapi"); }
  sandboxRun(command: string, execute = false) { return this.post("/sandbox/run", { command, execute }); }
}

export const durableflew = new DurableFlewClient();
