interface DonutProgressProps {
  /** Percentual de 0 a 100 */
  value: number
  size?: number
  strokeWidth?: number
  color?: string
  trackColor?: string
  label?: string
  sublabel?: string
  className?: string
}

export default function DonutProgress({
  value,
  size = 128,
  strokeWidth = 12,
  color = '#047857',
  trackColor = '#e2e8f0',
  label,
  sublabel,
  className = '',
}: DonutProgressProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value || 0)))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - pct / 100)

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${pct}% ${sublabel || ''}`.trim()}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 700ms ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span
          className="font-bold text-slate-900 tabular-nums"
          style={{ fontSize: Math.max(14, size / 5) }}
        >
          {label ?? `${pct}%`}
        </span>
        {sublabel && (
          <span className="mt-1 text-[10px] uppercase tracking-wide text-slate-400">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}
