export function JsonPanel({ data }: { data: unknown }) {
  return (
    <pre className="overflow-auto rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs leading-relaxed text-gray-800">
      {JSON.stringify(data, null, 2)}
    </pre>
  );
}
