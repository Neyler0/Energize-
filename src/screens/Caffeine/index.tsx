import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Coffee, Plus, AlertTriangle, Check, Zap, Clock } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { caffeineAtTime } from '../../lib/energyEngine';
import { Card } from '../../components/ui/Card';

function timeLabel(hour: number) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour % 1) * 60);
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}

const caffeineOptions = [
  { name: 'Espresso', dose: 75, icon: '☕' },
  { name: 'Café allongé', dose: 100, icon: '☕' },
  { name: 'Latte', dose: 65, icon: '🥛' },
  { name: 'Cappuccino', dose: 80, icon: '☕' },
  { name: 'Thé vert', dose: 30, icon: '🍵' },
  { name: 'Energy drink', dose: 150, icon: '⚡' },
  { name: 'Thé noir', dose: 47, icon: '🍵' },
  { name: 'Café filtre', dose: 130, icon: '☕' },
];

export function Caffeine() {
  const { caffeineToday, addCaffeineEntry, profile } = useAppStore();
  const [showAdd, setShowAdd] = useState(false);
  const [addTime, setAddTime] = useState(8);

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  // Generate caffeine curve for next 18h (hourly, 0.5h resolution)
  const curve = useMemo(() => {
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const h = currentHour - 4 + i * 0.5;
      const c = caffeineAtTime(caffeineToday, ((h % 24) + 24) % 24, profile.caffeineHalfLife);
      pts.push({ h: ((h % 24) + 24) % 24, c: Math.max(0, c), offset: i });
    }
    return pts;
  }, [caffeineToday, currentHour, profile.caffeineHalfLife]);

  const currentCaffeine = useMemo(() =>
    caffeineAtTime(caffeineToday, currentHour, profile.caffeineHalfLife),
    [caffeineToday, currentHour, profile.caffeineHalfLife]
  );

  // Bedtime caffeine level
  const bedtimeCaffeine = useMemo(() =>
    caffeineAtTime(caffeineToday, profile.sleepTime, profile.caffeineHalfLife),
    [caffeineToday, profile.sleepTime, profile.caffeineHalfLife]
  );

  // Recommended cutoff (< 20mg at bedtime)
  const safeCutoff = useMemo(() => {
    const maxDose = caffeineToday.reduce((m, e) => Math.max(m, e.dose), 0) || 95;
    const k = Math.LN2 / profile.caffeineHalfLife;
    // 20mg at bedtime: 20 = dose * e^(-k * (bedtime - t_coffee))
    const timeNeeded = Math.log(maxDose / 20) / k;
    return profile.sleepTime - timeNeeded;
  }, [caffeineToday, profile]);

  const totalDose = caffeineToday.reduce((s, e) => s + e.dose, 0);

  // SVG curve
  const W = 350, H = 100;
  const padX = 12, padY = 10;
  const chartW = W - padX * 2;
  const chartH = H - padY * 2;
  const maxC = Math.max(200, ...curve.map(p => p.c));

  const svgPts = curve.map((p, i) => ({
    x: padX + (i / (curve.length - 1)) * chartW,
    y: padY + chartH - (p.c / maxC) * chartH,
    c: p.c,
    h: p.h,
  }));

  const makePath = (pts: typeof svgPts) => {
    if (pts.length < 2) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const cp1x = prev.x + (curr.x - prev.x) * 0.4;
      const cp2x = curr.x - (curr.x - prev.x) * 0.4;
      d += ` C ${cp1x} ${prev.y}, ${cp2x} ${curr.y}, ${curr.x} ${curr.y}`;
    }
    return d;
  };

  const linePath = makePath(svgPts);
  const areaPath = linePath + ` L ${svgPts[svgPts.length - 1].x} ${H} L ${svgPts[0].x} ${H} Z`;

  // Now x position (index 8 = current time since we start 4h back)
  const nowIdx = 8;
  const nowX = svgPts[nowIdx]?.x ?? padX;

  const impactLabel = bedtimeCaffeine < 10 ? 'Aucun impact' : bedtimeCaffeine < 30 ? 'Impact faible' : bedtimeCaffeine < 60 ? 'Impact modéré' : 'Impact fort';
  const impactColor = bedtimeCaffeine < 10 ? '#10B981' : bedtimeCaffeine < 30 ? '#F59E0B' : bedtimeCaffeine < 60 ? '#F97316' : '#EF4444';

  return (
    <div className="h-full flex flex-col pt-14">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-2 pb-3">
        <div>
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Caféine</p>
          <h1 className="text-xl font-bold text-white">Courbe active</h1>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-semibold tap-highlight-none"
          style={{ background: 'rgba(124,110,255,0.15)', color: '#7C6EFF', border: '1px solid rgba(124,110,255,0.25)' }}
        >
          <Plus size={15} /> Ajouter
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none px-4 pb-28 space-y-3">

        {/* Caffeine curve card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-5"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,110,255,0.2)' }}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Maintenant</p>
              <span className="text-4xl font-bold text-gradient-energy">{Math.round(currentCaffeine)}</span>
              <span className="text-white/40 text-lg"> mg</span>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/40 mb-1">Total aujourd'hui</p>
              <span className="text-xl font-bold text-white">{totalDose} mg</span>
              <p className="text-xs mt-0.5" style={{ color: totalDose > 400 ? '#EF4444' : totalDose > 200 ? '#F59E0B' : '#10B981' }}>
                {totalDose > 400 ? '⚠ Trop élevé' : totalDose > 200 ? 'Modéré' : '✓ OK'}
              </p>
            </div>
          </div>

          {/* SVG Caffeine curve */}
          <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
            <defs>
              <linearGradient id="cafFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7C6EFF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#7C6EFF" stopOpacity="0" />
              </linearGradient>
            </defs>
            {/* Area */}
            <path d={areaPath} fill="url(#cafFill)" />
            {/* Line */}
            <path d={linePath} fill="none" stroke="#7C6EFF" strokeWidth="2" />
            {/* Now line */}
            <line x1={nowX} y1={padY} x2={nowX} y2={H} stroke="rgba(255,255,255,0.2)" strokeWidth="1" strokeDasharray="3 3" />
            {/* Now dot */}
            <circle cx={nowX} cy={svgPts[nowIdx]?.y ?? padY} r="4" fill="#7C6EFF" />
            <circle cx={nowX} cy={svgPts[nowIdx]?.y ?? padY} r="2" fill="white" />
            {/* Time labels */}
            {[0, 9, 18, 27, 35].map(idx => svgPts[idx] && (
              <text key={idx} x={svgPts[idx].x} y={H - 1} textAnchor="middle"
                fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="system-ui">
                {timeLabel(svgPts[idx].h)}
              </text>
            ))}
          </svg>
        </motion.div>

        {/* Sleep impact */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="rounded-3xl p-4"
          style={{ background: 'var(--bg-card)', border: `1px solid ${impactColor}30` }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: `${impactColor}18` }}>
              <Clock size={20} style={{ color: impactColor }} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-white">Impact sur le sommeil</p>
              <p className="text-xs text-white/40">{Math.round(bedtimeCaffeine)} mg à {timeLabel(profile.sleepTime)}</p>
            </div>
            <span className="text-xs font-bold px-3 py-1.5 rounded-xl"
              style={{ background: `${impactColor}20`, color: impactColor }}>
              {impactLabel}
            </span>
          </div>
          {bedtimeCaffeine > 30 && (
            <div className="mt-3 flex items-start gap-2 rounded-xl p-2.5"
              style={{ background: 'rgba(239,68,68,0.08)' }}>
              <AlertTriangle size={13} style={{ color: '#EF4444' }} className="mt-0.5 flex-shrink-0" />
              <p className="text-xs text-white/50">
                Coupe la caféine avant <strong className="text-white">{timeLabel(safeCutoff)}</strong> pour un sommeil optimal.
              </p>
            </div>
          )}
        </motion.div>

        {/* Half-life info */}
        <Card delay={0.08} gradient="energy">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={14} style={{ color: '#7C6EFF' }} />
            <p className="text-xs font-semibold text-white/60 uppercase tracking-wider">Ton métabolisme</p>
          </div>
          <p className="text-sm text-white/70 leading-relaxed">
            Demi-vie estimée : <strong className="text-gradient-energy">{profile.caffeineHalfLife}h</strong>
            {' '}— après {profile.caffeineHalfLife}h, il reste 50% de la caféine dans ton sang.
          </p>
          <div className="mt-3 flex gap-2">
            {[
              { label: '3h: Rapide', active: profile.caffeineHalfLife <= 3.5 },
              { label: '5.5h: Normal', active: profile.caffeineHalfLife > 3.5 && profile.caffeineHalfLife <= 6 },
              { label: '7h: Lent', active: profile.caffeineHalfLife > 6 },
            ].map(({ label, active }) => (
              <span key={label} className="text-xs px-2.5 py-1 rounded-lg font-medium"
                style={{ background: active ? 'rgba(124,110,255,0.2)' : 'rgba(255,255,255,0.05)', color: active ? '#7C6EFF' : 'rgba(255,255,255,0.3)' }}>
                {label}
              </span>
            ))}
          </div>
        </Card>

        {/* Today's intake */}
        <div>
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2 px-1">Aujourd'hui</p>
          <div className="space-y-2">
            {caffeineToday.length === 0 && (
              <Card gradient="none">
                <p className="text-sm text-white/30 text-center py-2">Aucune prise enregistrée</p>
              </Card>
            )}
            {caffeineToday.map((entry, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 rounded-2xl px-4 py-3"
                style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <Coffee size={18} style={{ color: '#7C6EFF' }} />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">{entry.dose} mg</p>
                  <p className="text-xs text-white/40">{timeLabel(entry.time)}</p>
                </div>
                <span className="text-xs text-white/30">
                  {Math.round(caffeineAtTime([entry], currentHour, profile.caffeineHalfLife))} mg restant
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Add modal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end"
            style={{ background: 'rgba(0,0,0,0.6)' }}
            onClick={() => setShowAdd(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 350, damping: 35 }}
              className="w-full rounded-t-[32px] px-5 pt-5 pb-10"
              style={{ background: 'var(--bg-surface)' }}
              onClick={e => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-white/20 mx-auto mb-5" />
              <h3 className="text-lg font-bold text-white mb-4">Ajouter une prise</h3>

              <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Heure</p>
              <input
                type="range" min={5} max={22} step={0.5}
                value={addTime}
                onChange={e => setAddTime(parseFloat(e.target.value))}
                className="w-full accent-violet-500 mb-1"
              />
              <p className="text-center text-sm text-white/60 mb-4">{timeLabel(addTime)}</p>

              <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Type</p>
              <div className="grid grid-cols-2 gap-2">
                {caffeineOptions.map(({ name, dose, icon }) => (
                  <button
                    key={name}
                    onClick={() => {
                      addCaffeineEntry({ time: addTime, dose });
                      setShowAdd(false);
                    }}
                    className="flex items-center gap-2.5 rounded-2xl px-3 py-3 text-left tap-highlight-none"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <span className="text-xl">{icon}</span>
                    <div>
                      <p className="text-xs font-semibold text-white">{name}</p>
                      <p className="text-xs text-white/40">{dose} mg</p>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
