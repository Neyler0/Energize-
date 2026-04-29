import { useMemo } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { generate24hCurve, calcSleepDebt } from '../../lib/energyEngine';

interface Props {
  height?: number;
  showLabels?: boolean;
  compact?: boolean;
}

export function EnergyCurve({ height = 140, showLabels = true, compact = false }: Props) {
  const { profile, sleepHistory, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight } = useAppStore();

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  const sleepDebt = useMemo(() => calcSleepDebt(sleepHistory, profile.sleepNeed), [sleepHistory, profile.sleepNeed]);

  const points = useMemo(() => generate24hCurve({
    profile,
    sleepDebt,
    caffeineEntries: caffeineToday,
    meals: mealsToday,
    stressEvents: stressToday,
    hrv: hrvToday,
    hadMorningLight,
    startHour: profile.wakeTime,
  }), [profile, sleepDebt, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight]);

  const W = 358;
  const H = height;
  const padX = compact ? 8 : 16;
  const padY = compact ? 8 : 16;
  const chartW = W - padX * 2;
  const chartH = H - padY * 2 - (showLabels ? 20 : 0);

  // Map points to SVG coordinates
  const svgPoints = points.map((p, i) => ({
    x: padX + (i / (points.length - 1)) * chartW,
    y: padY + chartH - (p.energy / 100) * chartH,
    energy: p.energy,
    hour: p.hour,
    label: p.label,
  }));

  // Current time x position — curve starts at wakeTime, spans 24h
  const wakeHour = profile.wakeTime;
  let hoursFromWake = currentHour - wakeHour;
  if (hoursFromWake < 0) hoursFromWake += 24;
  // Clamp: if we're before wake time, show at start; if past 24h window, show at end
  const nowFraction = Math.max(0, Math.min(1, hoursFromWake / 24));
  const nowX = padX + nowFraction * chartW;

  // Create smooth SVG path using cubic bezier
  const makePath = (pts: typeof svgPoints) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cp1x = prev.x + (curr.x - prev.x) * 0.4;
      const cp1y = prev.y;
      const cp2x = curr.x - (curr.x - prev.x) * 0.4;
      const cp2y = curr.y;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const linePath = makePath(svgPoints);
  const areaPath = linePath + ` L ${svgPoints[svgPoints.length - 1].x} ${H - (showLabels ? 20 : 0)} L ${svgPoints[0].x} ${H - (showLabels ? 20 : 0)} Z`;

  // Current energy value
  const nowIdx = Math.min(Math.floor(nowFraction * (points.length - 1)), points.length - 1);
  const currentEnergy = points[nowIdx]?.energy ?? 50;

  // Key time labels (every 4h)
  const labelPoints = svgPoints.filter(p => p.label !== '');

  // Past vs future split
  const splitX = nowX;

  return (
    <div className="relative w-full" style={{ height }}>
      <svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          {/* Energy gradient fill */}
          <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C6EFF" stopOpacity="0.35" />
            <stop offset="60%" stopColor="#4ECDC4" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#4ECDC4" stopOpacity="0" />
          </linearGradient>
          {/* Past (slightly muted) */}
          <linearGradient id="pastFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C6EFF" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#4ECDC4" stopOpacity="0" />
          </linearGradient>
          {/* Line gradient */}
          <linearGradient id="energyLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7C6EFF" />
            <stop offset="50%" stopColor="#5B8DEF" />
            <stop offset="100%" stopColor="#4ECDC4" />
          </linearGradient>
          {/* Clip for past */}
          <clipPath id="clipPast">
            <rect x={0} y={0} width={splitX} height={H} />
          </clipPath>
          {/* Clip for future */}
          <clipPath id="clipFuture">
            <rect x={splitX} y={0} width={W} height={H} />
          </clipPath>
          {/* Glow filter */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>

        {/* Horizontal reference lines */}
        {[25, 50, 75].map(level => (
          <line
            key={level}
            x1={padX} y1={padY + chartH - (level / 100) * chartH}
            x2={W - padX} y2={padY + chartH - (level / 100) * chartH}
            stroke="rgba(255,255,255,0.04)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        {/* Area fill - past */}
        <path d={areaPath} fill="url(#pastFill)" clipPath="url(#clipPast)" />

        {/* Area fill - future */}
        <path d={areaPath} fill="url(#energyFill)" clipPath="url(#clipFuture)" />

        {/* Line - past (muted) */}
        <path d={linePath} fill="none" stroke="rgba(124,110,255,0.4)" strokeWidth="2" clipPath="url(#clipPast)" />

        {/* Line - future (vivid) */}
        <path d={linePath} fill="none" stroke="url(#energyLine)" strokeWidth="2.5" clipPath="url(#clipFuture)" />

        {/* Now vertical line */}
        <line
          x1={nowX} y1={padY}
          x2={nowX} y2={H - (showLabels ? 20 : 0)}
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
          strokeDasharray="3 3"
        />

        {/* Now dot */}
        <circle
          cx={nowX}
          cy={padY + chartH - (currentEnergy / 100) * chartH}
          r="5"
          fill="#7C6EFF"
          filter="url(#glow)"
        />
        <circle
          cx={nowX}
          cy={padY + chartH - (currentEnergy / 100) * chartH}
          r="2.5"
          fill="white"
        />

        {/* Time labels */}
        {showLabels && labelPoints.map((p, i) => (
          <text
            key={i}
            x={p.x}
            y={H - 4}
            textAnchor="middle"
            fill="rgba(255,255,255,0.3)"
            fontSize="9"
            fontFamily="-apple-system, system-ui, sans-serif"
          >
            {p.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
