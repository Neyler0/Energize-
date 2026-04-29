import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Moon, Plus, ChevronLeft, Check, Sunrise, Star, TrendingDown, TrendingUp } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calcSleepDebt } from '../../lib/energyEngine';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';

const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const qualityLabels = ['Mauvais', 'Passable', 'Correct', 'Bon', 'Excellent'];
const qualityColors = ['#EF4444', '#F59E0B', '#10B981', '#4ECDC4', '#7C6EFF'];

interface LogModalProps {
  onClose: () => void;
  onSave: (duration: number, quality: number) => void;
}

function LogModal({ onClose, onSave }: LogModalProps) {
  const [duration, setDuration] = useState(7.5);
  const [quality, setQuality] = useState(3);

  const hours = Math.floor(duration);
  const mins = Math.round((duration % 1) * 60);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-50 flex items-end"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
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
        <h3 className="text-lg font-bold text-white mb-5">Logger cette nuit</h3>

        {/* Duration slider */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm text-white/50">Durée de sommeil</span>
            <span className="text-xl font-bold text-gradient-sleep">{hours}h{mins > 0 ? `${mins}m` : ''}</span>
          </div>
          <input
            type="range" min={4} max={11} step={0.25}
            value={duration}
            onChange={e => setDuration(parseFloat(e.target.value))}
            className="w-full accent-amber-400"
          />
          <div className="flex justify-between text-xs text-white/20 mt-1">
            <span>4h</span><span>7.5h</span><span>11h</span>
          </div>
        </div>

        {/* Quality */}
        <div className="mb-8">
          <p className="text-sm text-white/50 mb-3">Qualité ressentie</p>
          <div className="flex gap-2">
            {qualityLabels.map((label, i) => (
              <button
                key={i}
                onClick={() => setQuality(i + 1)}
                className="flex-1 py-3 rounded-xl text-xs font-semibold tap-highlight-none transition-all"
                style={{
                  background: quality === i + 1 ? qualityColors[i] : 'var(--bg-card)',
                  color: quality === i + 1 ? 'white' : 'rgba(255,255,255,0.4)',
                  border: quality === i + 1 ? 'none' : '1px solid rgba(255,255,255,0.06)',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button variant="sleep" size="lg" fullWidth onClick={() => onSave(duration, quality / 5)}>
          <Check size={16} className="inline mr-2" />Enregistrer
        </Button>
      </motion.div>
    </motion.div>
  );
}

export function Sleep() {
  const { sleepHistory, addSleepEntry, profile } = useAppStore();
  const [showLog, setShowLog] = useState(false);

  const sleepDebt = useMemo(() => calcSleepDebt(sleepHistory, profile.sleepNeed), [sleepHistory, profile.sleepNeed]);

  const last7 = sleepHistory.slice(-7);
  const avgDuration = last7.length > 0 ? last7.reduce((s, e) => s + e.duration, 0) / last7.length : 0;
  const avgQuality = last7.length > 0 ? last7.reduce((s, e) => s + e.quality, 0) / last7.length : 0;

  const maxBarH = 80;

  const handleSave = (duration: number, quality: number) => {
    addSleepEntry({
      date: new Date().toISOString().split('T')[0],
      duration,
      quality,
      wakeTime: profile.wakeTime,
    });
    setShowLog(false);
  };

  const debtColor = sleepDebt < 1 ? '#10B981' : sleepDebt < 2 ? '#F59E0B' : '#EF4444';
  const recoveryNights = Math.ceil(sleepDebt / 0.85);

  return (
    <div className="h-full flex flex-col pt-14">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-2 pb-3">
        <div>
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Sommeil</p>
          <h1 className="text-xl font-bold text-white">Analyse</h1>
        </div>
        <button
          onClick={() => setShowLog(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-semibold tap-highlight-none"
          style={{ background: 'rgba(245,158,11,0.15)', color: '#F59E0B', border: '1px solid rgba(245,158,11,0.25)' }}
        >
          <Plus size={15} /> Logger
        </button>
      </div>

      {/* Scrollable */}
      <div className="flex-1 overflow-y-auto scrollbar-none px-4 pb-28 space-y-3">

        {/* Sleep debt hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-5"
          style={{ background: 'var(--bg-card)', border: `1px solid ${debtColor}30` }}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-1">Dette de sommeil</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold" style={{ color: debtColor }}>{sleepDebt.toFixed(1)}h</span>
                <span className="text-white/40">accumulées</span>
              </div>
              <p className="text-xs text-white/30 mt-1">
                {sleepDebt < 0.5 ? '✓ Tu es bien reposé' :
                 sleepDebt < 2 ? `Récupération en ~${recoveryNights} nuit${recoveryNights > 1 ? 's' : ''}` :
                 `Besoin de ${recoveryNights} nuits de récupération`}
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
              style={{ background: `${debtColor}15` }}>
              <Moon size={26} style={{ color: debtColor }} />
            </div>
          </div>

          {/* Debt bar */}
          <div>
            <div className="flex justify-between text-xs text-white/30 mb-1.5">
              <span>Reposé</span><span>Optimal 7 nuits</span><span>Epuisé</span>
            </div>
            <div className="h-2 rounded-full w-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="h-full rounded-full transition-all duration-700"
                style={{ width: `${Math.min(100, (sleepDebt / 8) * 100)}%`, background: `linear-gradient(90deg, #10B981, ${debtColor})` }} />
            </div>
          </div>
        </motion.div>

        {/* Sleep stats */}
        <div className="grid grid-cols-2 gap-2">
          <Card delay={0.05} padding="p-4" gradient="sleep">
            <p className="text-xs text-white/40 mb-1">Moyenne (7j)</p>
            <p className="text-2xl font-bold text-white">{avgDuration.toFixed(1)}h</p>
            <div className="flex items-center gap-1 mt-1">
              {avgDuration >= profile.sleepNeed ? (
                <><TrendingUp size={12} style={{ color: '#10B981' }} /><span className="text-xs" style={{ color: '#10B981' }}>Objectif atteint</span></>
              ) : (
                <><TrendingDown size={12} style={{ color: '#EF4444' }} /><span className="text-xs" style={{ color: '#EF4444' }}>-{(profile.sleepNeed - avgDuration).toFixed(1)}h/nuit</span></>
              )}
            </div>
          </Card>
          <Card delay={0.08} padding="p-4" gradient="sleep">
            <p className="text-xs text-white/40 mb-1">Qualité moyenne</p>
            <p className="text-2xl font-bold text-white">{Math.round(avgQuality * 100)}%</p>
            <div className="flex gap-1 mt-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={12} fill={i < Math.round(avgQuality * 5) ? '#F59E0B' : 'none'}
                  style={{ color: '#F59E0B' }} />
              ))}
            </div>
          </Card>
        </div>

        {/* 7-day bar chart */}
        <Card delay={0.1} gradient="sleep">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-4">7 dernières nuits</p>
          <div className="flex items-end justify-between gap-1.5">
            {last7.map((entry, i) => {
              const barH = Math.max(4, Math.round((entry.duration / 10) * maxBarH));
              const isBelowNeed = entry.duration < profile.sleepNeed;
              // getDay() returns 0=Sun…6=Sat; convert to Mon=0…Sun=6 for French array
              const todayFr = (new Date().getDay() + 6) % 7;
              const dayIdx = (todayFr - (last7.length - 1 - i) + 7) % 7;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-[9px] text-white/30 font-bold">
                    {Math.floor(entry.duration)}h
                  </span>
                  <div className="w-full rounded-xl overflow-hidden" style={{ height: maxBarH, background: 'rgba(255,255,255,0.05)' }}>
                    <div
                      className="w-full rounded-xl transition-all duration-500"
                      style={{
                        height: barH,
                        marginTop: maxBarH - barH,
                        background: isBelowNeed
                          ? 'linear-gradient(180deg, #EF4444, #F59E0B)'
                          : 'linear-gradient(180deg, #F59E0B, #EF4444)',
                        opacity: i === last7.length - 1 ? 1 : 0.5 + (i / last7.length) * 0.5,
                      }}
                    />
                  </div>
                  <span className="text-[9px] text-white/30">{days[dayIdx]}</span>
                </div>
              );
            })}
          </div>
          {/* Need line indicator */}
          <div className="flex items-center gap-2 mt-3">
            <div className="h-px flex-1" style={{ background: 'rgba(245,158,11,0.4)', borderTop: '1px dashed rgba(245,158,11,0.4)' }} />
            <span className="text-[10px] text-amber-400/60">Besoin: {profile.sleepNeed}h</span>
          </div>
        </Card>

        {/* Sleep architecture info */}
        <Card delay={0.15} gradient="none">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Architecture du sommeil</p>
          <div className="space-y-3">
            {[
              { phase: 'Sommeil léger', pct: 55, color: '#4ECDC4' },
              { phase: 'Sommeil profond', pct: 20, color: '#7C6EFF' },
              { phase: 'REM (rêves)', pct: 25, color: '#EC4899' },
            ].map(({ phase, pct, color }) => (
              <div key={phase}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-white/60">{phase}</span>
                  <span className="font-semibold" style={{ color }}>{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Tips */}
        <Card delay={0.18} gradient="sleep">
          <div className="flex items-center gap-3 mb-3">
            <Sunrise size={18} style={{ color: '#F59E0B' }} />
            <p className="text-sm font-bold text-white">Conseil du jour</p>
          </div>
          <p className="text-sm text-white/50 leading-relaxed">
            Ta dette est <strong style={{ color: debtColor }}>{sleepDebt.toFixed(1)}h</strong>.
            Pour récupérer, dors <strong className="text-white">{(profile.sleepNeed + 0.5).toFixed(1)}h</strong> les {recoveryNights} prochaines nuits.
            {sleepDebt > 2 && ' Évite aussi la caféine après 12h.'}
          </p>
        </Card>
      </div>

      {/* Log modal */}
      <AnimatePresence>
        {showLog && <LogModal onClose={() => setShowLog(false)} onSave={handleSave} />}
      </AnimatePresence>
    </div>
  );
}
