export default function Home() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center p-8 text-center">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--primary)]/30 bg-[var(--primary)]/10 px-4 py-1.5 text-xs font-semibold tracking-wider text-[var(--text-heading)] uppercase">
        Foundations Ready
      </div>
      <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[var(--text-heading)] sm:text-6xl">
        99<span className="text-gradient-brand">sweepstakes</span>.com
      </h1>
      <p className="mt-4 max-w-xl text-base text-[var(--text-body)]">
        Phase 0 Foundations initialized. Design tokens, fonts, and quality gates are active.
      </p>
    </div>
  );
}
