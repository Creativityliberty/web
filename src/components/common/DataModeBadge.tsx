export function DataModeBadge({ mode }: { mode: string }) {
  const cls = mode === "live" 
    ? "bg-emerald-100 text-emerald-700 border-emerald-200" 
    : mode === "error" 
      ? "bg-rose-100 text-rose-700 border-rose-200" 
      : "bg-blue-100 text-blue-700 border-blue-200";
      
  return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${cls}`}>{mode}</span>;
}
