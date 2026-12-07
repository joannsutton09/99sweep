export default function GameDetailLoading() {
  return (
    <div className="mx-auto max-w-[1140px] animate-pulse px-4 py-8 sm:px-6">
      <div className="h-4 w-56 rounded bg-white/10" />
      <div className="royale-panel mt-6 flex flex-col items-center gap-8 rounded-3xl p-6 sm:p-10 lg:flex-row">
        <div className="aspect-square w-full max-w-[240px] shrink-0 rounded-3xl bg-white/10 sm:max-w-[320px]" />
        <div className="w-full space-y-4">
          <div className="h-10 w-2/3 rounded-xl bg-white/10" />
          <div className="h-4 w-full rounded bg-white/10" />
          <div className="h-4 w-5/6 rounded bg-white/10" />
          <div className="mt-6 h-12 w-64 rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}
