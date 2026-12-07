export default function AccountLoading() {
  return (
    <div className="mx-auto max-w-[1140px] animate-pulse px-6 py-8">
      <div className="h-6 w-36 rounded-full bg-white/10" />
      <div className="mt-3 h-10 w-64 rounded-xl bg-white/10" />
      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card h-44 rounded-[24px] p-6">
            <div className="h-4 w-28 rounded bg-white/10" />
            <div className="mt-4 h-9 w-40 rounded bg-white/10" />
            <div className="mt-6 h-9 w-full rounded-xl bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
