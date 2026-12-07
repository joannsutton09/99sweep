export default function GamesLoading() {
  return (
    <div className="mx-auto max-w-[1140px] animate-pulse px-6 py-12">
      <div className="mx-auto h-7 w-36 rounded-full bg-white/10" />
      <div className="mx-auto mt-4 h-12 w-72 rounded-2xl bg-white/10" />
      <div className="glass-card mt-10 mb-10 flex h-20 items-center justify-between rounded-[24px] p-6">
        <div className="h-4 w-48 rounded bg-white/10" />
        <div className="h-10 w-64 rounded-xl bg-white/10" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="royale-card flex flex-col rounded-2xl p-3">
            <div className="aspect-square w-full rounded-xl bg-white/10" />
            <div className="mt-3 h-5 w-2/3 rounded bg-white/10" />
            <div className="mt-3 h-10 w-full rounded-xl bg-white/10" />
            <div className="mt-2 h-9 w-full rounded-xl bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  );
}
