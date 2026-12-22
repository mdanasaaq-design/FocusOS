export default function ProgressRing({
  percent = 0,
  size = 140,
  stroke = 12,
  label,
  sublabel,
  color = "rgb(var(--focusos-brass-400) / 1)",
  ariaLabel = "Progress",
}) {
  const safePercent = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  const safeSize = Number.isFinite(size) && size > 0 ? size : 140;
  const safeStroke = Number.isFinite(stroke) && stroke > 0 ? Math.min(stroke, safeSize / 2) : 12;
  const radius = (safeSize - safeStroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      role="progressbar"
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safePercent)}
    >
      <svg width={safeSize} height={safeSize} className="-rotate-90" aria-hidden="true" focusable="false">
        <circle
          cx={safeSize / 2}
          cy={safeSize / 2}
          r={radius}
          fill="none"
          stroke="rgb(var(--focusos-ink-700) / 1)"
          strokeWidth={safeStroke}
        />
        <circle
          cx={safeSize / 2}
          cy={safeSize / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={safeStroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset var(--focusos-motion-slow) var(--focusos-ease-standard)" }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        {label !== undefined && label !== null && (
          <span className="text-2xl font-display font-semibold text-parchment-100">{label}</span>
        )}
        {sublabel && <span className="mt-0.5 text-[11px] text-parchment-300">{sublabel}</span>}
      </div>
    </div>
  );
}
