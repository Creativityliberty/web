export function PageHeader({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
      <div>
        <div className="text-xs font-semibold uppercase tracking-widest text-gray-400">DurableFlew Console</div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">{title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-500">{description}</p>
      </div>
      {children}
    </div>
  );
}
