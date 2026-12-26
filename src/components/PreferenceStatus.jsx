export default function PreferenceStatus({ status, error, onRetry, onSignOut }) {
  if (status === "error") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-ink-950 px-6 py-10 text-parchment-100">
        <section className="w-full max-w-lg rounded-2xl border border-ink-700 bg-ink-900 p-6" role="alert">
          <p className="text-xs uppercase tracking-wider text-clay-400">Preferences unavailable</p>
          <h1 className="mt-2 text-xl font-semibold">FocusOS could not load your settings.</h1>
          <p className="mt-3 text-sm leading-6 text-parchment-300">Your saved settings have not been replaced. Check your connection and retry.</p>
          {error && <p className="mt-2 text-xs text-parchment-300/70">{error}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={onRetry} className="rounded-lg bg-brass-500 px-4 py-2 text-sm font-semibold text-ink-950">Retry</button>
            <button type="button" onClick={() => onSignOut?.()} className="rounded-lg border border-ink-600 px-4 py-2 text-sm text-parchment-200 hover:bg-ink-800">Sign out</button>
          </div>
        </section>
      </main>
    );
  }
  return <main className="min-h-screen flex items-center justify-center bg-ink-950 text-parchment-300" role="status" aria-live="polite"><span className="text-sm">Loading your settings…</span></main>;
}
