export default function StatCard({
  title,
  value,
  percent,
  color = "rgb(var(--focusos-brass-400) / 1)",
  sublabel,
  children,
}) {
  const hasValue = value !== undefined && value !== null && value !== "";
  const hasProgress = typeof percent === "number" && Number.isFinite(percent);
  const safePercent = hasProgress ? Math.min(100, Math.max(0, percent)) : 0;

  return (
    <section className="card min-w-0">
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-parchment-300">{title}</p>
        {hasValue && (
          <p className="shrink-0 text-sm font-display font-semibold" style={{ color }}>
            {value}
          </p>
        )}
      </div>
      {hasProgress && (
        <div
          className="h-1.5 overflow-hidden rounded-full bg-ink-700"
          role="progressbar"
          aria-label={title ? `${title} progress` : "Progress"}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(safePercent)}
        >
          <div
            className="h-full rounded-full transition-[width] duration-200"
            style={{ width: `${safePercent}%`, backgroundColor: color }}
          />
        </div>
      )}
      {sublabel && <p className="mt-2 text-[11px] text-parchment-300">{sublabel}</p>}
      {children}
    </section>
  );
}
