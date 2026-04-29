interface Props {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  bgColor?: string;
  children?: React.ReactNode;
  glow?: boolean;
}

export function ProgressRing({
  value,
  size = 100,
  strokeWidth = 8,
  color = '#7C6EFF',
  bgColor = 'rgba(255,255,255,0.06)',
  children,
  glow = false,
}: Props) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (value / 100) * circ;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <defs>
          {glow && (
            <filter id="ring-glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          )}
          <linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#7C6EFF" />
            <stop offset="100%" stopColor="#4ECDC4" />
          </linearGradient>
        </defs>
        {/* Background circle */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress arc */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={color === 'gradient' ? 'url(#ring-grad)' : color}
          strokeWidth={strokeWidth}
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          filter={glow ? 'url(#ring-glow)' : undefined}
          style={{ transition: 'stroke-dasharray 1s ease' }}
        />
      </svg>
      {children && (
        <div className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
}
