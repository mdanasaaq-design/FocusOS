export default function Logo({ size = 32, className = "", title = "ClarityOS" }) {
  const dimension = Number.isFinite(Number(size)) && Number(size) > 0 ? Number(size) : 32;

  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 32 32"
      className={className}
      role="img"
      aria-label={title}
      focusable="false"
    >
      <circle cx="16" cy="16" r="13" fill="none" stroke="rgb(var(--focusos-brass-400) / 1)" strokeWidth="1.4" opacity="0.35" />
      <circle cx="16" cy="16" r="9" fill="none" stroke="rgb(var(--focusos-brass-400) / 1)" strokeWidth="1.8" opacity="0.7" />
      <circle cx="16" cy="16" r="3.2" fill="rgb(var(--focusos-brass-400) / 1)" />
      <circle cx="16" cy="3.4" r="1.4" fill="rgb(var(--focusos-teal-400) / 1)" />
    </svg>
  );
}
