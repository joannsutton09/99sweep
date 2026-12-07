export default function RootLoading() {
  return (
    <div className="mx-auto max-w-[1180px] animate-pulse px-4 py-12 sm:px-6">
      <div className="mx-auto h-8 w-44 rounded-full bg-white/10" />
      <div className="mx-auto mt-5 h-12 w-3/4 max-w-[540px] rounded-2xl bg-white/10" />
      <div className="mx-auto mt-3 h-5 w-2/3 max-w-[440px] rounded-xl bg-white/10" />
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="royale-card rounded-2xl p-3">
            <div className="aspect-square w-full rounded-xl bg-white/10" />
            <div className="mt-3 h-5 w-3/4 rounded-lg bg-white/10" />
            <div className="mt-3 h-10 w-full rounded-xl bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
