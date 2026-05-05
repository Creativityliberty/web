"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Brain,
  CheckCircle2,
  Clock,
  Database,
  FileText,
  GitBranch,
  Link2,
  Network,
  Play,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from "lucide-react";
import { durableflew } from "@/lib/durableflew-client";
import { JsonPanel } from "@/components/common/JsonPanel";
import { MarkdownRenderer } from "@/components/common/MarkdownRenderer";
import { PageHeader } from "./PageHeader";

type AnyRecord = Record<string, any>;
type TabId = "overview" | "capture" | "importers" | "review" | "quality" | "search" | "decisions" | "graph" | "mcp" | "wakeup" | "raw";

const TABS: Array<{ id: TabId; label: string; description: string }> = [
  { id: "overview", label: "Overview", description: "Memory health, coverage and ingestion state." },
  { id: "capture", label: "Auto Capture", description: "Runtime events captured automatically into DurableMemory." },
  { id: "importers", label: "Importers", description: "Claude, ChatGPT, Slack, Markdown, JSONL and project log imports." },
  { id: "review", label: "Review Queue", description: "Deduplication, source reconciliation and import review before merge." },
  { id: "quality", label: "Quality", description: "Trust scoring, quality signals and staleness detection." },
  { id: "search", label: "Recall Search", description: "Source-cited local memory search." },
  { id: "decisions", label: "Decision Ledger", description: "Active decisions, confidence and sources." },
  { id: "graph", label: "Temporal Graph", description: "Entities, relations, lineage and supersession." },
  { id: "mcp", label: "Memory MCP", description: "Read-only memory tools exposed to compatible agents." },
  { id: "wakeup", label: "Wake-up Pack", description: "Minimal context pack for agents and humans." },
  { id: "raw", label: "Raw Payloads", description: "Debug view for API payloads." },
];

function asArray<T = AnyRecord>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function numberOf(record: AnyRecord | null | undefined, key: string, fallback = 0): number {
  const value = record?.[key];
  return typeof value === "number" ? value : fallback;
}

function textOf(record: AnyRecord | null | undefined, keys: string[], fallback = "—"): string {
  for (const key of keys) {
    const value = record?.[key];
    if (typeof value === "string" && value.trim()) return value;
    if (typeof value === "number") return String(value);
  }
  return fallback;
}

function truncate(value: unknown, length = 150): string {
  const text = typeof value === "string" ? value : JSON.stringify(value ?? "", null, 2);
  if (!text) return "—";
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

function formatTime(value: unknown): string {
  if (typeof value !== "number") return "—";
  try {
    return new Date(value * 1000).toLocaleString();
  } catch {
    return "—";
  }
}

function scorePct(value: unknown): string {
  if (typeof value !== "number") return "—";
  if (value <= 1) return `${Math.round(value * 100)}%`;
  return value.toFixed(2);
}

function getSearchResults(payload: AnyRecord | null): AnyRecord[] {
  return asArray(payload?.results);
}

function getDecisions(payload: AnyRecord | null): AnyRecord[] {
  return asArray(payload?.decisions);
}

function getGraphEntities(payload: AnyRecord | null): AnyRecord[] {
  return asArray(payload?.entities);
}

function getGraphRelations(payload: AnyRecord | null): AnyRecord[] {
  return asArray(payload?.relations);
}

function relationSummary(graph: AnyRecord | null): Array<[string, number]> {
  const rel = graph?.relation_types;
  if (!rel || typeof rel !== "object") return [];
  return Object.entries(rel).map(([key, value]) => [key, typeof value === "number" ? value : 0]);
}

function entitySummary(graph: AnyRecord | null): Array<[string, number]> {
  const rel = graph?.entity_types;
  if (!rel || typeof rel !== "object") return [];
  return Object.entries(rel).map(([key, value]) => [key, typeof value === "number" ? value : 0]);
}

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-[2rem] border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-black/10 backdrop-blur-xl", className)}>{children}</section>;
}

function MiniButton({ children, onClick, tone = "neutral", disabled = false }: { children: React.ReactNode; onClick?: () => void; tone?: "neutral" | "primary" | "violet" | "danger"; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-black uppercase tracking-wider transition",
        disabled && "cursor-not-allowed opacity-40",
        tone === "neutral" && "border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10",
        tone === "primary" && "bg-blue-500 text-white shadow-lg shadow-blue-500/25 hover:bg-blue-400",
        tone === "violet" && "bg-violet-500 text-white shadow-lg shadow-violet-500/25 hover:bg-violet-400",
        tone === "danger" && "bg-rose-500 text-white shadow-lg shadow-rose-500/25 hover:bg-rose-400",
      )}
    >
      {children}
    </button>
  );
}

function StatCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="rounded-2xl bg-blue-500/10 p-3 text-blue-200">{icon}</div>
        <div className="text-right">
          <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">{label}</div>
          <div className="mt-1 text-3xl font-black tracking-tight text-white">{value}</div>
        </div>
      </div>
      {hint && <div className="mt-3 text-xs leading-5 text-slate-400">{hint}</div>}
    </div>
  );
}

function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-white/10 bg-black/20 p-8 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-400">
        <Sparkles className="h-5 w-5" />
      </div>
      <div className="text-sm font-black text-slate-200">{title}</div>
      <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}

export function MemoryClient() {
  const [tab, setTab] = useState<TabId>("overview");
  const [query, setQuery] = useState("tower decision blueprint");
  const [graphQuery, setGraphQuery] = useState("durableflew");
  const [limit, setLimit] = useState(10);
  const [project, setProject] = useState("");
  const [memoryType, setMemoryType] = useState("");
  const [mcpTool, setMcpTool] = useState("memory_status");
  const [mcpPayload, setMcpPayload] = useState("{}");
  const [importPath, setImportPath] = useState("./workspace/imports");
  const [importer, setImporter] = useState("auto");
  const [status, setStatus] = useState<AnyRecord | null>(null);
  const [search, setSearch] = useState<AnyRecord | null>(null);
  const [decisions, setDecisions] = useState<AnyRecord | null>(null);
  const [graph, setGraph] = useState<AnyRecord | null>(null);
  const [graphResult, setGraphResult] = useState<AnyRecord | null>(null);
  const [wakeUp, setWakeUp] = useState<AnyRecord | null>(null);
  const [mcpManifest, setMcpManifest] = useState<AnyRecord | null>(null);
  const [captureStatus, setCaptureStatus] = useState<AnyRecord | null>(null);
  const [captureEvents, setCaptureEvents] = useState<AnyRecord | null>(null);
  const [importFormats, setImportFormats] = useState<AnyRecord | null>(null);
  const [importPreview, setImportPreview] = useState<AnyRecord | null>(null);
  const [importResult, setImportResult] = useState<AnyRecord | null>(null);
  const [dedupStatus, setDedupStatus] = useState<AnyRecord | null>(null);
  const [dedupScan, setDedupScan] = useState<AnyRecord | null>(null);
  const [reviewQueue, setReviewQueue] = useState<AnyRecord | null>(null);
  const [sourceReconcile, setSourceReconcile] = useState<AnyRecord | null>(null);
  const [qualityStatus, setQualityStatus] = useState<AnyRecord | null>(null);
  const [qualityScan, setQualityScan] = useState<AnyRecord | null>(null);
  const [qualityItems, setQualityItems] = useState<AnyRecord | null>(null);
  const [stalenessReport, setStalenessReport] = useState<AnyRecord | null>(null);
  const [mcpCall, setMcpCall] = useState<AnyRecord | null>(null);
  const [mcpAudit, setMcpAudit] = useState<AnyRecord | null>(null);
  const [selected, setSelected] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const memoryTools = useMemo(() => asArray<AnyRecord>(mcpManifest?.tools), [mcpManifest]);
  const searchResults = useMemo(() => getSearchResults(search), [search]);
  const decisionRows = useMemo(() => getDecisions(decisions), [decisions]);
  const graphEntities = useMemo(() => getGraphEntities(graphResult), [graphResult]);
  const graphRelations = useMemo(() => getGraphRelations(graphResult), [graphResult]);

  async function withLoad(label: string, fn: () => Promise<void>) {
    setLoading(label);
    try {
      await fn();
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(null);
    }
  }

  async function refresh() {
    await withLoad("refresh", async () => {
      const [s, g, d, m, a, cs, ce, ds, rq, qs, sr] = await Promise.all([
        durableflew.memoryStatus(),
        durableflew.memoryGraphSummary(),
        durableflew.memoryDecisions(),
        durableflew.memoryMcpManifest(),
        durableflew.memoryMcpAudit(20).catch(() => ({ entries: [] })),
        durableflew.memoryCaptureStatus().catch(() => null),
        durableflew.memoryCaptureEvents(25).catch(() => ({ events: [] })),
        durableflew.memoryDedupStatus().catch(() => null),
        durableflew.memoryReviewQueue("pending", undefined, 50).catch(() => ({ items: [] })),
      ]);
      setStatus(s);
      setGraph(g);
      setDecisions(d);
      setMcpManifest(m);
      setMcpAudit(a);
      setCaptureStatus(cs);
      setCaptureEvents(ce);
      setDedupStatus(ds);
      setReviewQueue(rq);
      setQualityStatus(qs);
      setStalenessReport(sr);
      const formats = await durableflew.memoryImporterFormats().catch(() => null);
      if (formats) setImportFormats(formats);
    });
  }

  async function ingest() {
    await withLoad("ingest", async () => {
      await durableflew.memoryIngest({ sources: ["runs", "artifacts", "blueprint"], build_graph: true });
      await refresh();
    });
  }

  async function captureSweep() {
    await withLoad("capture-sweep", async () => {
      const result = await durableflew.memoryCaptureSweep({ runs: true, artifacts: true, hitl: true, build_graph: true });
      setSelected(result);
      setCaptureStatus(await durableflew.memoryCaptureStatus());
      setCaptureEvents(await durableflew.memoryCaptureEvents(25));
      await refresh();
    });
  }

  async function captureDemoEvent() {
    await withLoad("capture-event", async () => {
      const result = await durableflew.memoryCaptureEvent({ event_type: "custom.event", title: "Manual capture from Memory Console", payload: { note: "Operator-triggered memory checkpoint", query, project: project || "durableflew-fullstack" }, risk: "low" });
      setSelected(result);
      setCaptureStatus(await durableflew.memoryCaptureStatus());
      setCaptureEvents(await durableflew.memoryCaptureEvents(25));
    });
  }


  async function previewImport() {
    await withLoad("import-preview", async () => {
      const result = await durableflew.memoryImportPreview({ path: importPath, importer, project: project || undefined, recursive: true, limit_files: 12, limit_chunks: 8 });
      setImportPreview(result);
      setSelected(result);
      setTab("importers");
    });
  }

  async function runImport(dryRun = false) {
    await withLoad(dryRun ? "import-dry-run" : "import-run", async () => {
      const result = await durableflew.memoryImportRun({ path: importPath, importer, project: project || "durableflew-fullstack", recursive: true, dry_run: dryRun, build_graph: !dryRun, infer_decisions: true });
      setImportResult(result);
      setSelected(result);
      setTab("importers");
      await refresh();
    });
  }


  async function scanDedup() {
    await withLoad("dedup-scan", async () => {
      const result = await durableflew.memoryDedupScan({ threshold: 0.86, limit: 500, project: project || undefined, include_near: true });
      setDedupScan(result);
      setReviewQueue(await durableflew.memoryReviewQueue("pending", undefined, 100));
      setDedupStatus(await durableflew.memoryDedupStatus());
      setSelected(result);
      setTab("review");
    });
  }

  async function reconcileSources(apply = false) {
    await withLoad(apply ? "source-reconcile-apply" : "source-reconcile", async () => {
      const result = await durableflew.memorySourcesReconcile({ apply, create_review: true });
      setSourceReconcile(result);
      setReviewQueue(await durableflew.memoryReviewQueue("pending", undefined, 100));
      setDedupStatus(await durableflew.memoryDedupStatus());
      setSelected(result);
      setTab("review");
    });
  }

  async function resolveReview(review_id: string, action = "merge") {
    await withLoad("review-resolve", async () => {
      const result = await durableflew.memoryReviewResolve({ review_id, action, note: "Resolved from Memory Console 3.5.6" });
      setSelected(result);
      setReviewQueue(await durableflew.memoryReviewQueue("pending", undefined, 100));
      setDedupStatus(await durableflew.memoryDedupStatus());
      await refresh();
    });
  }

  async function buildGraph() {
    await withLoad("build graph", async () => {
      await durableflew.memoryGraphBuild({});
      const g = await durableflew.memoryGraphSummary();
      setGraph(g);
    });
  }

  async function doSearch() {
    await withLoad("search", async () => {
      const result = await durableflew.memorySearch(query, limit, { project, memory_type: memoryType });
      setSearch(result);
      setTab("search");
      setSelected(getSearchResults(result)[0] || null);
    });
  }

  async function doWakeUp() {
    await withLoad("wake-up", async () => {
      const result = await durableflew.memoryWakeUp({ query, markdown: true, project: project || undefined });
      setWakeUp(result);
      setTab("wakeup");
    });
  }

  async function doGraphQuery() {
    await withLoad("graph query", async () => {
      const result = await durableflew.memoryGraphQuery(graphQuery, 50, { project, status: "active" });
      setGraphResult(result);
      setTab("graph");
      setSelected(getGraphRelations(result)[0] || getGraphEntities(result)[0] || null);
    });
  }

  async function callMcp() {
    await withLoad("mcp call", async () => {
      let parsed: AnyRecord = {};
      try {
        parsed = JSON.parse(mcpPayload || "{}");
      } catch {
        throw new Error("MCP payload must be valid JSON.");
      }
      const result = await durableflew.memoryMcpCall(mcpTool, parsed);
      setMcpCall(result);
      const audit = await durableflew.memoryMcpAudit(20).catch(() => null);
      if (audit) setMcpAudit(audit);
      setTab("mcp");
    });
  }

  async function exportMemory() {
    await withLoad("export", async () => {
      const result = await durableflew.memoryExport({});
      setSelected(result);
      await refresh();
    });
  }

  useEffect(() => {
    refresh();
  }, []);


  async function scanQuality() { await withLoad("quality-scan", async () => { const result = await durableflew.memoryQualityScan({ threshold_days: 120, low_trust_threshold: 0.45, limit: 1000, project: project || undefined }); setQualityScan(result); setQualityStatus(await durableflew.memoryQualityStatus()); setQualityItems(await durableflew.memoryQualityItems(undefined, undefined, 0.55, undefined, 100)); setStalenessReport(await durableflew.memoryStalenessReport(120, 100)); }); }
  async function loadLowTrust() { await withLoad("quality-items", async () => setQualityItems(await durableflew.memoryQualityItems(undefined, undefined, 0.55, undefined, 100))); }
  async function loadStale() { await withLoad("staleness-report", async () => setStalenessReport(await durableflew.memoryStalenessReport(120, 100))); }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Memory Console"
        description="Cockpit DurableMemory complet : ingestion, recall source-cited, decision ledger, wake-up context, MCP read-only et Temporal Memory Graph."
      >
        <div className="flex flex-wrap gap-2">
          <MiniButton onClick={refresh} disabled={!!loading}><RefreshCw className="h-3.5 w-3.5" />Refresh</MiniButton>
          <MiniButton onClick={ingest} tone="primary" disabled={!!loading}><Database className="h-3.5 w-3.5" />Ingest</MiniButton>
          <MiniButton onClick={buildGraph} tone="violet" disabled={!!loading}><Network className="h-3.5 w-3.5" />Build Graph</MiniButton>
          <MiniButton onClick={scanDedup} disabled={!!loading}><ShieldCheck className="h-3.5 w-3.5" />Dedup Scan</MiniButton>
          <MiniButton onClick={exportMemory} disabled={!!loading}><FileText className="h-3.5 w-3.5" />Export</MiniButton>
        </div>
      </PageHeader>

      {error && (
        <div className="rounded-3xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm leading-6 text-rose-100">
          <span className="font-black">Memory Console error:</span> {error}
        </div>
      )}

      <Panel className="bg-gradient-to-br from-blue-500/10 via-white/[0.045] to-violet-500/10">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          <StatCard icon={<Database className="h-5 w-5" />} label="Sources" value={numberOf(status, "sources")} hint="Files, runs, artifacts and Blueprint sources indexed." />
          <StatCard icon={<Brain className="h-5 w-5" />} label="Items" value={numberOf(status, "items")} hint="Raw memory items stored with metadata." />
          <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Decisions" value={numberOf(status, "decisions")} hint="Decision ledger entries extracted from sources." />
          <StatCard icon={<Workflow className="h-5 w-5" />} label="Entities" value={numberOf(graph, "entities", numberOf(status, "temporal_entities"))} hint="Temporal graph entities." />
          <StatCard icon={<GitBranch className="h-5 w-5" />} label="Relations" value={numberOf(graph, "relations", numberOf(status, "temporal_relations"))} hint="Active and historical memory relations." />
          <StatCard icon={<Zap className="h-5 w-5" />} label="MCP Tools" value={memoryTools.length} hint="Read-only tools exposed to compatible agents." />
          <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Review" value={numberOf(dedupStatus?.review_counts, "pending")} hint="Pending dedup/source reconciliation checks." />
        </div>
      </Panel>

      <Panel>
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
          <div className="flex-1">
            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Recall query</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-blue-400/60"
              placeholder="why did we choose this architecture?"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 xl:w-[26rem]">
            <div>
              <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Project</label>
              <input value={project} onChange={(e) => setProject(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm" placeholder="optional" />
            </div>
            <div>
              <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Type</label>
              <input value={memoryType} onChange={(e) => setMemoryType(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm" placeholder="decision/artifact" />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <MiniButton onClick={doSearch} tone="primary" disabled={!!loading}><Search className="h-3.5 w-3.5" />Search</MiniButton>
            <MiniButton onClick={doWakeUp} tone="violet" disabled={!!loading}><Brain className="h-3.5 w-3.5" />Wake-up</MiniButton>
            <MiniButton onClick={doGraphQuery} disabled={!!loading}><Network className="h-3.5 w-3.5" />Graph</MiniButton>
          </div>
        </div>
      </Panel>

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-2xl border px-4 py-2 text-xs font-black uppercase tracking-wider transition",
              tab === item.id ? "border-blue-400 bg-blue-500 text-white shadow-lg shadow-blue-500/20" : "border-white/10 bg-white/[0.04] text-slate-400 hover:bg-white/10 hover:text-white",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <div className="rounded-2xl border border-blue-400/20 bg-blue-400/10 p-3 text-sm text-blue-100">Running: {loading}…</div>}

      {tab === "overview" && (
        <div className="grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
          <Panel>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black">MemoryOps Health</h2>
                <p className="mt-1 text-sm text-slate-500">Local SQLite memory, graph counts, source coverage and action readiness.</p>
              </div>
              <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-200">{status?.backend || "sqlite"}</span>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <OverviewRow label="Memory path" value={status?.path} />
              <OverviewRow label="Active graph relations" value={graph?.active_relations} />
              <OverviewRow label="Superseded relations" value={graph?.superseded_relations} />
              <OverviewRow label="MCP audit entries" value={asArray(mcpAudit?.entries).length} />
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <SummaryBars title="Entity Types" data={entitySummary(graph)} />
              <SummaryBars title="Relation Types" data={relationSummary(graph)} />
            </div>
          </Panel>
          <Panel>
            <h2 className="text-lg font-black">Operator Runbook</h2>
            <div className="mt-4 space-y-3 text-sm leading-6 text-slate-400">
              <RunbookStep icon={<Database className="h-4 w-4" />} title="1. Ingest runtime" text="Import runs, artifacts and Blueprint files into DurableMemory." />
              <RunbookStep icon={<Network className="h-4 w-4" />} title="2. Build graph" text="Generate entities and temporal relations from indexed memory." />
              <RunbookStep icon={<Search className="h-4 w-4" />} title="3. Search / decide" text="Recall exact source snippets and inspect decision lineage." />
              <RunbookStep icon={<Brain className="h-4 w-4" />} title="4. Wake up agents" text="Export a compact, source-cited context pack for the next task." />
            </div>
          </Panel>
        </div>
      )}


      {tab === "capture" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <Panel>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-black uppercase tracking-[0.28em] text-blue-200">Auto Memory Capture</div>
                <h3 className="mt-2 text-2xl font-black text-white">Capture runtime events as memory</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">Runs, artifacts, HITL, tool calls, sandbox executions and quality gates are converted into source-cited DurableMemory items.</p>
              </div>
              <div className={cn("rounded-2xl px-3 py-2 text-xs font-black uppercase", captureStatus?.enabled ? "bg-emerald-500/15 text-emerald-200" : "bg-rose-500/15 text-rose-200")}>{captureStatus?.enabled ? "Enabled" : "Disabled"}</div>
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <StatCard icon={<Activity className="h-5 w-5" />} label="Events" value={numberOf(captureStatus, "events")} />
              <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Captured" value={numberOf(captureStatus, "captured")} />
              <StatCard icon={<Clock className="h-5 w-5" />} label="Skipped" value={numberOf(captureStatus, "skipped")} />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <MiniButton onClick={captureSweep} tone="primary" disabled={!!loading}><RefreshCw className="h-4 w-4" /> Sweep current runtime</MiniButton>
              <MiniButton onClick={captureDemoEvent} tone="violet" disabled={!!loading}><Zap className="h-4 w-4" /> Capture checkpoint</MiniButton>
            </div>
          </Panel>
          <Panel>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Recent capture events</div>
                <h3 className="mt-2 text-xl font-black text-white">Audit spine</h3>
              </div>
              <MiniButton onClick={() => withLoad("capture-events", async () => setCaptureEvents(await durableflew.memoryCaptureEvents(50)))} disabled={!!loading}>Refresh</MiniButton>
            </div>
            <div className="space-y-3">
              {asArray<AnyRecord>(captureEvents?.events).length === 0 && <EmptyState title="No capture events yet" description="Run a Tower action, sandbox command, tool call, HITL answer, or use Sweep current runtime." />}
              {asArray<AnyRecord>(captureEvents?.events).map((event) => (
                <button key={event.event_id} onClick={() => setSelected(event)} className="w-full rounded-2xl border border-white/10 bg-black/20 p-4 text-left hover:bg-white/[0.06]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-black text-white">{event.title}</div>
                    <span className={cn("rounded-full px-2 py-1 text-[10px] font-black uppercase", event.captured ? "bg-emerald-500/15 text-emerald-200" : "bg-slate-500/15 text-slate-300")}>{event.captured ? "captured" : "skipped"}</span>
                  </div>
                  <div className="mt-2 text-xs text-slate-500">{event.event_type} · {formatTime(event.created_at)}</div>
                  <div className="mt-2 text-xs text-slate-400">{truncate(event.reason || event.payload, 140)}</div>
                </button>
              ))}
            </div>
          </Panel>
        </div>
      )}


      {tab === "importers" && (
        <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
          <Panel>
            <div className="text-xs font-black uppercase tracking-[0.28em] text-blue-200">Memory Importers</div>
            <h2 className="mt-2 text-2xl font-black text-white">Bring old AI work into the palace</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Import Claude Code JSONL, ChatGPT exports, Claude.ai exports, Slack JSON, Markdown/TXT, generic JSONL and project logs. Preview first, then write source-cited memories.</p>
            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Path or folder</label>
                <input value={importPath} onChange={(e) => setImportPath(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white" placeholder="./exports/chatgpt or ~/.claude/projects" />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Importer</label>
                  <select value={importer} onChange={(e) => setImporter(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white">
                    {asArray<string>(importFormats?.formats || ["auto", "claude-code", "chatgpt", "claude-ai", "slack", "markdown", "jsonl", "project-log"]).map((fmt) => <option key={fmt} value={fmt}>{fmt}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">Project tag</label>
                  <input value={project} onChange={(e) => setProject(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm text-white" placeholder="durableflew" />
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <MiniButton onClick={previewImport} disabled={!!loading}><Search className="h-3.5 w-3.5" />Preview</MiniButton>
                <MiniButton onClick={() => runImport(true)} disabled={!!loading}>Dry run</MiniButton>
                <MiniButton onClick={() => runImport(false)} tone="primary" disabled={!!loading}><Database className="h-3.5 w-3.5" />Import</MiniButton>
              </div>
            </div>
          </Panel>
          <div className="space-y-5">
            <Panel>
              <h3 className="text-lg font-black">Preview</h3>
              {!importPreview ? <EmptyState title="No preview yet" description="Point to an export folder or file, then preview before writing to memory." /> : <JsonPanel data={importPreview} />}
            </Panel>
            <Panel>
              <h3 className="text-lg font-black">Last import result</h3>
              {!importResult ? <EmptyState title="No import run yet" description="Run dry-run or import to see chunk counts, skipped files and status." /> : <JsonPanel data={importResult} />}
            </Panel>
          </div>
        </div>
      )}

      {tab === "review" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <Panel>
            <div className="text-xs font-black uppercase tracking-[0.28em] text-blue-200">Dedup / Reconciliation</div>
            <h2 className="mt-2 text-2xl font-black text-white">Import Review Queue</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Scan memory items for exact/near duplicates, reconcile duplicated sources, then approve or reject merge candidates. No item is deleted automatically.</p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Pending" value={numberOf(dedupStatus?.review_counts, "pending")} />
              <StatCard icon={<CheckCircle2 className="h-5 w-5" />} label="Merged" value={numberOf(dedupStatus?.review_counts, "merged")} />
              <StatCard icon={<Link2 className="h-5 w-5" />} label="Sources" value={numberOf(sourceReconcile || {}, "groups", numberOf(dedupStatus || {}, "source_reconciliations"))} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <MiniButton onClick={scanDedup} tone="primary" disabled={!!loading}>Scan duplicates</MiniButton>
              <MiniButton onClick={() => reconcileSources(false)} disabled={!!loading}>Queue source conflicts</MiniButton>
              <MiniButton onClick={() => withLoad("review-refresh", async () => setReviewQueue(await durableflew.memoryReviewQueue("pending", undefined, 100)))} disabled={!!loading}>Refresh queue</MiniButton>
            </div>
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-black uppercase tracking-widest text-slate-400">Last scan</h3>
              {!dedupScan ? <EmptyState title="No dedup scan yet" description="Run Scan duplicates after imports or auto-capture sweeps." /> : <JsonPanel data={dedupScan} />}
            </div>
          </Panel>
          <Panel>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-lg font-black text-white">Pending review items</h3>
              <span className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-black uppercase text-slate-300">{asArray<AnyRecord>(reviewQueue?.items).length} loaded</span>
            </div>
            <div className="space-y-3">
              {asArray<AnyRecord>(reviewQueue?.items).length === 0 && <EmptyState title="Review queue is empty" description="Run a dedup scan or source reconciliation to create review candidates." />}
              {asArray<AnyRecord>(reviewQueue?.items).map((item) => (
                <div key={item.review_id} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <button onClick={() => setSelected(item)} className="block w-full text-left">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-sm font-black text-white">{item.issue_type}</div>
                      <span className="rounded-full bg-amber-400/10 px-2 py-1 text-[10px] font-black uppercase text-amber-200">{scorePct(item.confidence)}</span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-400">{item.reason}</p>
                    <div className="mt-2 text-[10px] uppercase tracking-widest text-slate-500">{item.primary_item_id || item.source_id} → {item.candidate_item_id || item.candidate_source_id}</div>
                  </button>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <MiniButton onClick={() => resolveReview(item.review_id, "merge")} tone="primary" disabled={!!loading}>Merge</MiniButton>
                    <MiniButton onClick={() => resolveReview(item.review_id, "keep")} disabled={!!loading}>Keep separate</MiniButton>
                    <MiniButton onClick={() => resolveReview(item.review_id, "reject")} tone="danger" disabled={!!loading}>Reject</MiniButton>
                  </div>
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}


      {tab === "quality" && (
        <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <Panel>
            <div className="text-xs font-black uppercase tracking-[0.28em] text-blue-200">Quality / Trust</div>
            <h2 className="mt-2 text-2xl font-black text-white">Memory trust and staleness control</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">Score source fidelity, duplicate state, freshness, redaction, importance and manual stale/superseded marks. Nothing is deleted automatically.</p>
            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <StatCard icon={<ShieldCheck className="h-5 w-5" />} label="Scored" value={numberOf(qualityStatus || {}, "scored_items")} />
              <StatCard icon={<Clock className="h-5 w-5" />} label="Stale" value={numberOf(qualityStatus?.status_counts, "stale") + numberOf(qualityStatus?.status_counts, "superseded")} />
              <StatCard icon={<Activity className="h-5 w-5" />} label="Low trust" value={numberOf(qualityStatus?.trust_counts, "low")} />
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              <MiniButton onClick={scanQuality} tone="primary" disabled={!!loading}>Scan quality</MiniButton>
              <MiniButton onClick={loadLowTrust} disabled={!!loading}>Load low-trust</MiniButton>
              <MiniButton onClick={loadStale} disabled={!!loading}>Staleness report</MiniButton>
            </div>
            <div className="mt-5">{!qualityScan ? <EmptyState title="No quality scan yet" description="Run Scan quality after imports, dedup or auto-capture." /> : <JsonPanel data={qualityScan} />}</div>
          </Panel>
          <div className="space-y-5">
            <Panel>
              <h3 className="text-lg font-black text-white">Low-trust / stale items</h3>
              <div className="mt-4 space-y-3">
                {asArray<AnyRecord>(qualityItems?.items || stalenessReport?.items).length === 0 && <EmptyState title="No quality items loaded" description="Run Scan quality, then load low-trust or stale items." />}
                {asArray<AnyRecord>(qualityItems?.items || stalenessReport?.items).map((item) => (
                  <button key={item.item_id} onClick={() => setSelected(item)} className="block w-full rounded-2xl border border-white/10 bg-black/20 p-4 text-left hover:border-blue-400/50">
                    <div className="flex items-center justify-between gap-3"><div className="text-sm font-black text-white">{item.memory_type || item.staleness_status || "memory"}</div><span className="rounded-full bg-blue-500/15 px-2 py-1 text-[10px] font-black uppercase text-blue-200">trust {scorePct(item.trust_score)}</span></div>
                    <p className="mt-2 text-xs leading-5 text-slate-400">{truncate(item.item_preview || item.factors, 180)}</p>
                    <div className="mt-2 text-[10px] uppercase tracking-widest text-slate-500">{item.staleness_status} · freshness {scorePct(item.freshness_score)} · {asArray(item.warnings).join(", ") || "no warnings"}</div>
                  </button>
                ))}
              </div>
            </Panel>
            <Panel><h3 className="text-lg font-black">Staleness report</h3>{!stalenessReport ? <EmptyState title="No staleness report" description="Run Staleness report after scanning quality." /> : <JsonPanel data={stalenessReport} />}</Panel>
          </div>
        </div>
      )}

      {tab === "search" && (
        <div className="grid gap-5 xl:grid-cols-[1fr_.8fr]">
          <Panel>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black">Recall Results</h2>
              <select value={limit} onChange={(e) => setLimit(Number(e.target.value))} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs">
                {[5, 10, 25, 50].map((n) => <option key={n} value={n}>{n} results</option>)}
              </select>
            </div>
            {searchResults.length === 0 ? <EmptyState title="No search run yet" description="Enter a query, then click Search to retrieve source-cited memory snippets." /> : (
              <div className="space-y-3">
                {searchResults.map((result, index) => {
                  const item = result.item || {};
                  const source = result.source || {};
                  return (
                    <button key={`${item.item_id || index}`} onClick={() => setSelected(result)} className="block w-full rounded-[1.5rem] border border-white/10 bg-black/20 p-4 text-left transition hover:border-blue-400/50 hover:bg-blue-500/10">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="text-xs font-black uppercase tracking-widest text-blue-200">{item.memory_type || "memory"}</div>
                          <h3 className="mt-1 text-sm font-black text-white">{truncate(item.text, 120)}</h3>
                        </div>
                        <div className="rounded-full border border-white/10 px-3 py-1 text-[10px] font-black text-slate-300">score {scorePct(result.score)}</div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-[10px] uppercase tracking-wider text-slate-500">
                        <span>{item.project || "no-project"}</span><span>•</span><span>{source.title || source.path || "source"}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Panel>
          <Inspector title="Source Inspector" payload={selected || search} />
        </div>
      )}

      {tab === "decisions" && (
        <div className="grid gap-5 xl:grid-cols-[1fr_.8fr]">
          <Panel>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-black">Decision Ledger</h2>
              <div className="text-xs text-slate-500">{decisionRows.length} loaded</div>
            </div>
            {decisionRows.length === 0 ? <EmptyState title="No decisions indexed" description="Run Ingest to extract decisions from Blueprint, runs and artifacts." /> : (
              <div className="space-y-3">
                {decisionRows.map((decision, index) => (
                  <button key={decision.decision_id || index} onClick={() => setSelected(decision)} className="block w-full rounded-[1.5rem] border border-white/10 bg-black/20 p-4 text-left transition hover:border-emerald-400/50 hover:bg-emerald-500/10">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-200">{decision.status || "active"}</span>
                          <span className="text-[10px] uppercase tracking-widest text-slate-500">confidence {scorePct(decision.confidence)}</span>
                        </div>
                        <h3 className="mt-2 text-sm font-black text-white">{truncate(decision.title || decision.chosen, 150)}</h3>
                        <p className="mt-2 text-xs leading-5 text-slate-500">{truncate(decision.reason, 240)}</p>
                      </div>
                    </div>
                    <div className="mt-3 text-[10px] uppercase tracking-widest text-slate-500">{decision.project || "no-project"} · {formatTime(decision.created_at)}</div>
                  </button>
                ))}
              </div>
            )}
          </Panel>
          <Inspector title="Decision Inspector" payload={selected || decisions} />
        </div>
      )}

      {tab === "graph" && (
        <div className="space-y-5">
          <Panel>
            <div className="grid gap-3 md:grid-cols-[1fr_auto]">
              <input value={graphQuery} onChange={(e) => setGraphQuery(e.target.value)} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm" placeholder="Graph query: project, entity, decision, artifact…" />
              <MiniButton onClick={doGraphQuery} tone="violet"><Network className="h-3.5 w-3.5" />Query Graph</MiniButton>
            </div>
          </Panel>
          <div className="grid gap-5 xl:grid-cols-[.75fr_1fr_.75fr]">
            <Panel>
              <h2 className="mb-4 text-lg font-black">Entities</h2>
              <div className="space-y-2">
                {graphEntities.length === 0 ? <EmptyState title="No graph query yet" description="Query the graph to inspect entities." /> : graphEntities.map((entity, index) => (
                  <button key={entity.entity_id || index} onClick={() => setSelected(entity)} className="w-full rounded-2xl border border-white/10 bg-black/20 p-3 text-left hover:border-violet-400/50">
                    <div className="text-[10px] font-black uppercase tracking-widest text-violet-200">{entity.entity_type || "entity"}</div>
                    <div className="mt-1 text-sm font-bold text-white">{truncate(entity.label, 90)}</div>
                    <div className="mt-1 text-[10px] text-slate-500">{entity.project || "no-project"}</div>
                  </button>
                ))}
              </div>
            </Panel>
            <Panel>
              <h2 className="mb-4 text-lg font-black">Relations</h2>
              <div className="space-y-2">
                {graphRelations.length === 0 ? <EmptyState title="No relations selected" description="Run Graph query after Build Graph to inspect temporal relations." /> : graphRelations.map((relation, index) => (
                  <button key={relation.relation_id || index} onClick={() => setSelected(relation)} className="w-full rounded-2xl border border-white/10 bg-black/20 p-3 text-left hover:border-blue-400/50">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-200">{relation.relation_type || "relation"}</span>
                      <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-slate-400">{relation.status || "active"}</span>
                    </div>
                    <div className="mt-2 text-sm text-white">{truncate(relation.statement, 180)}</div>
                    <div className="mt-2 text-[10px] uppercase tracking-widest text-slate-500">observed {formatTime(relation.observed_at)}</div>
                  </button>
                ))}
              </div>
            </Panel>
            <Inspector title="Graph Inspector" payload={selected || graphResult || graph} />
          </div>
        </div>
      )}

      {tab === "mcp" && (
        <div className="grid gap-5 xl:grid-cols-[.85fr_1fr]">
          <Panel>
            <h2 className="text-lg font-black">Memory MCP Tools</h2>
            <p className="mt-1 text-sm text-slate-500">Read-only memory tools for compatible agents. Calls are audited locally.</p>
            <div className="mt-4 space-y-2">
              {memoryTools.map((tool, index) => (
                <button key={tool.name || index} onClick={() => { setMcpTool(tool.name || "memory_status"); setSelected(tool); }} className="block w-full rounded-2xl border border-white/10 bg-black/20 p-3 text-left hover:border-blue-400/50">
                  <div className="flex items-center justify-between gap-3">
                    <div className="text-sm font-black text-white">{tool.name}</div>
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[10px] font-black uppercase text-emerald-200">{tool.risk_level || "low"}</span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-slate-500">{tool.description}</p>
                </button>
              ))}
            </div>
          </Panel>
          <Panel>
            <h2 className="text-lg font-black">MCP Call Console</h2>
            <div className="mt-4 grid gap-3 md:grid-cols-[.7fr_1fr]">
              <select value={mcpTool} onChange={(e) => setMcpTool(e.target.value)} className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-sm">
                {memoryTools.map((tool, index) => <option key={tool.name || index} value={tool.name}>{tool.name}</option>)}
              </select>
              <MiniButton onClick={callMcp} tone="primary"><Play className="h-3.5 w-3.5" />Call read-only tool</MiniButton>
            </div>
            <textarea value={mcpPayload} onChange={(e) => setMcpPayload(e.target.value)} rows={7} className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 p-4 font-mono text-xs text-blue-100 outline-none" />
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <JsonPanel data={mcpCall || selected || { tool: mcpTool }} />
              <JsonPanel data={mcpAudit || { entries: [] }} />
            </div>
          </Panel>
        </div>
      )}

      {tab === "wakeup" && (
        <div className="grid gap-5 xl:grid-cols-[1fr_.75fr]">
          <Panel>
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-black">Wake-up Context Pack</h2>
                <p className="mt-1 text-sm text-slate-500">Source-cited minimal context to start a new agent session without reloading the whole archive.</p>
              </div>
              <MiniButton onClick={doWakeUp} tone="violet"><Brain className="h-3.5 w-3.5" />Regenerate</MiniButton>
            </div>
            {wakeUp?.markdown ? <MarkdownRenderer content={String(wakeUp.markdown)} /> : <EmptyState title="No wake-up generated" description="Click Wake-up to generate a compact context pack from current query and decisions." />}
          </Panel>
          <Inspector title="Wake-up Payload" payload={wakeUp} />
        </div>
      )}

      {tab === "raw" && (
        <div className="grid gap-4 xl:grid-cols-2">
          <JsonPanel data={{ status, decisions, graph, mcpManifest }} />
          <JsonPanel data={{ search, graphResult, wakeUp, mcpCall, mcpAudit, importFormats, importPreview, importResult, qualityStatus, qualityScan, qualityItems, stalenessReport, selected }} />
        </div>
      )}
    </div>
  );
}

function OverviewRow({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
      <div className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-500">{label}</div>
      <div className="mt-1 break-all text-sm font-bold text-slate-100">{String(value ?? "—")}</div>
    </div>
  );
}

function SummaryBars({ title, data }: { title: string; data: Array<[string, number]> }) {
  const max = Math.max(1, ...data.map(([, value]) => value));
  return (
    <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
      <h3 className="mb-3 text-sm font-black text-white">{title}</h3>
      {data.length === 0 ? <div className="text-sm text-slate-500">No data yet.</div> : (
        <div className="space-y-3">
          {data.map(([label, value]) => (
            <div key={label}>
              <div className="mb-1 flex justify-between gap-3 text-xs"><span className="text-slate-400">{label}</span><span className="font-black text-white">{value}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-blue-400" style={{ width: `${(value / max) * 100}%` }} /></div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function RunbookStep({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-white/10 bg-black/20 p-3">
      <div className="mt-0.5 text-blue-200">{icon}</div>
      <div><div className="text-sm font-black text-slate-100">{title}</div><div className="text-xs leading-5 text-slate-500">{text}</div></div>
    </div>
  );
}

function Inspector({ title, payload }: { title: string; payload: unknown }) {
  return (
    <Panel className="min-w-0">
      <div className="mb-3 flex items-center gap-2">
        <Link2 className="h-4 w-4 text-blue-200" />
        <h2 className="text-lg font-black">{title}</h2>
      </div>
      {payload ? <JsonPanel data={payload} /> : <EmptyState title="Nothing selected" description="Select an item to inspect its source metadata and raw payload." />}
    </Panel>
  );
}
