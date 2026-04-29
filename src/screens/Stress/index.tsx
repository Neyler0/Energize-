import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Plus, Heart, Wind, Flame, Dumbbell, ChevronRight, TrendingDown } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Card } from '../../components/ui/Card';
import { ProgressRing } from '../../components/ui/ProgressRing';

const stressOptions = [
  { label: 'Faible', intensity: 0.2, color: '#10B981', emoji: '😌' },
  { label: 'Modéré', intensity: 0.5, color: '#F59E0B', emoji: '😤' },
  { label: 'Élevé', intensity: 0.8, color: '#F97316', emoji: '😰' },
  { label: 'Extrême', intensity: 1.0, color: '#EF4444', emoji: '😫' },
];

const exerciseOptions = [
  { label: 'Yoga / Étirements', intensity: 'low', emoji: '🧘', melatoninImpact: 5 },
  { label: 'Marche', intensity: 'low', emoji: '🚶', melatoninImpact: 5 },
  { label: 'Course légère', intensity: 'moderate', emoji: '🏃', melatoninImpact: 25 },
  { label: 'Musculation', intensity: 'high', emoji: '💪', melatoninImpact: 45 },
  { label: 'HIIT', intensity: 'high', emoji: '⚡', melatoninImpact: 50 },
  { label: 'Cyclisme', intensity: 'moderate', emoji: '🚴', melatoninImpact: 30 },
];

function timeLabel(hour: number) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour % 1) * 60);
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}

export function Stress() {
  const { stressToday, addStressEvent, hrvToday, setHrv, exerciseToday, setExercise } = useAppStore();
  const [showStressAdd, setShowStressAdd] = useState(false);
  const [showExerciseAdd, setShowExerciseAdd] = useState(false);
  const [stressTime, setStressTime] = useState(12);
  const [exerciseTime, setExerciseTime] = useState(7);

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  const hrvColor = !hrvToday ? '#888' : hrvToday >= 70 ? '#10B981' : hrvToday >= 50 ? '#4ECDC4' : hrvToday >= 30 ? '#F59E0B' : '#EF4444';
  const hrvLabel = !hrvToday ? 'Non mesuré' : hrvToday >= 70 ? 'Excellent' : hrvToday >= 50 ? 'Bon' : hrvToday >= 30 ? 'Tendu' : 'Épuisé';
  const recoveryScore = Math.min(100, Math.round((hrvToday ?? 0) / 100 * 100));

  const stressLevel = useMemo(() => {
    if (stressToday.length === 0) return 0;
    return stressToday.reduce((s, e) => s + e.intensity, 0) / stressToday.length;
  }, [stressToday]);

  const exerciseWarning = useMemo(() => {
    if (!exerciseToday) return null;
    const { time, intensity } = exerciseToday;
    if (time >= 19) return { severity: 'high', delay: intensity === 'high' ? 90 : 45 };
    if (time >= 17) return { severity: 'moderate', delay: intensity === 'high' ? 45 : 20 };
    return null;
  }, [exerciseToday]);

  return (
    <div className="h-full flex flex-col pt-14">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-2 pb-3">
        <div>
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Stress & Sport</p>
          <h1 className="text-xl font-bold text-white">Récupération</h1>
        </div>
        <button
          onClick={() => setShowStressAdd(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-sm font-semibold tap-highlight-none"
          style={{ background: 'rgba(236,72,153,0.15)', color: '#EC4899', border: '1px solid rgba(236,72,153,0.25)' }}
        >
          <Plus size={15} /> Logger
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none px-4 pb-28 space-y-3">

        {/* HRV Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-5"
          style={{ background: 'var(--bg-card)', border: `1px solid ${hrvColor}30` }}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-white/40 uppercase tracking-wider mb-1">VFC du matin</p>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold" style={{ color: hrvColor }}>{hrvToday ?? '--'}</span>
                <span className="text-white/40">ms</span>
              </div>
              <p className="text-sm font-semibold mt-1" style={{ color: hrvColor }}>{hrvLabel}</p>
            </div>
            <ProgressRing
              value={Math.min(100, ((hrvToday ?? 0) / 100) * 100)}
              size={72}
              strokeWidth={7}
              color={hrvColor}
              glow
            >
              <Heart size={20} style={{ color: hrvColor }} />
            </ProgressRing>
          </div>

          {/* HRV meaning */}
          <div className="rounded-2xl p-3" style={{ background: `${hrvColor}10` }}>
            <p className="text-xs text-white/50 leading-relaxed">
              {(hrvToday ?? 0) >= 70
                ? '✓ Système nerveux très bien récupéré. Idéal pour l\'effort ou les décisions importantes.'
                : (hrvToday ?? 0) >= 50
                ? 'Récupération correcte. Activité modérée recommandée.'
                : (hrvToday ?? 0) >= 30
                ? '⚠ SNV tendu. Privilégie la récupération. Évite l\'effort intense.'
                : '🔴 SNV épuisé. Repos strict. Pas de sport aujourd\'hui.'}
            </p>
          </div>

          {/* HRV update */}
          <div className="mt-3">
            <p className="text-xs text-white/30 mb-2">Mettre à jour</p>
            <input
              type="range" min={20} max={120} step={1}
              value={hrvToday ?? 50}
              onChange={e => setHrv(parseInt(e.target.value))}
              className="w-full"
              style={{ accentColor: hrvColor }}
            />
            <div className="flex justify-between text-xs text-white/20 mt-1">
              <span>20ms</span><span>50ms</span><span>80ms</span><span>120ms</span>
            </div>
          </div>
        </motion.div>

        {/* Stress today */}
        <Card delay={0.05} gradient="stress">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Stress aujourd'hui</p>
            <span className="text-xs font-bold px-2.5 py-1 rounded-lg"
              style={{
                background: stressLevel > 0.6 ? 'rgba(239,68,68,0.2)' : stressLevel > 0.3 ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)',
                color: stressLevel > 0.6 ? '#EF4444' : stressLevel > 0.3 ? '#F59E0B' : '#10B981',
              }}>
              {stressLevel === 0 ? 'Calme' : stressLevel <= 0.3 ? 'Faible' : stressLevel <= 0.6 ? 'Modéré' : 'Élevé'}
            </span>
          </div>

          {/* Stress bar */}
          <div className="h-2 rounded-full mb-3" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${stressLevel * 100}%`,
                background: 'linear-gradient(90deg, #EC4899, #8B5CF6)',
              }} />
          </div>

          {stressToday.length === 0 && (
            <p className="text-xs text-white/30 text-center py-1">Aucun stress loggé aujourd'hui ✓</p>
          )}

          {stressToday.map((s, i) => {
            const opt = stressOptions.find(o => Math.abs(o.intensity - s.intensity) < 0.2) ?? stressOptions[0];
            return (
              <div key={i} className="flex items-center gap-2 mt-2 rounded-xl px-3 py-2"
                style={{ background: 'rgba(255,255,255,0.04)' }}>
                <span>{opt.emoji}</span>
                <span className="text-xs text-white/60">{opt.label}</span>
                <span className="text-xs text-white/30 ml-auto">{timeLabel(s.time)}</span>
              </div>
            );
          })}
        </Card>

        {/* Exercise tracking */}
        <Card delay={0.1} gradient="none">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Dumbbell size={16} style={{ color: '#4ECDC4' }} />
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Sport du jour</p>
            </div>
            <button
              onClick={() => setShowExerciseAdd(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl tap-highlight-none"
              style={{ background: 'rgba(78,205,196,0.15)', color: '#4ECDC4' }}
            >
              + Ajouter
            </button>
          </div>

          {!exerciseToday ? (
            <p className="text-xs text-white/30 text-center py-2">Aucun sport enregistré</p>
          ) : (
            <div>
              <div className="flex items-center gap-3 rounded-2xl p-3"
                style={{ background: 'rgba(78,205,196,0.08)', border: '1px solid rgba(78,205,196,0.15)' }}>
                <Flame size={18} style={{ color: '#4ECDC4' }} />
                <div>
                  <p className="text-sm font-semibold text-white">
                    {exerciseToday.intensity === 'low' ? 'Légère' : exerciseToday.intensity === 'moderate' ? 'Modérée' : 'Intense'}
                  </p>
                  <p className="text-xs text-white/40">{timeLabel(exerciseToday.time)} — {exerciseToday.duration}min</p>
                </div>
              </div>

              {exerciseWarning && (
                <div className="mt-2 rounded-xl p-3 flex items-start gap-2"
                  style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)' }}>
                  <TrendingDown size={14} style={{ color: '#EF4444' }} className="mt-0.5 flex-shrink-0" />
                  <p className="text-xs text-white/50 leading-relaxed">
                    Sport tardif → mélatonine supprimée ~{exerciseWarning.delay}min.{' '}
                    Endormissement retardé de <strong className="text-white">{exerciseWarning.delay}min</strong> prévu.
                  </p>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Best exercise times */}
        <Card delay={0.12} gradient="none">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Meilleurs créneaux</p>
          <div className="space-y-2">
            {[
              { time: '6h–8h', label: 'Optimal', desc: '+35% énergie, zéro impact sommeil', color: '#10B981' },
              { time: '15h–17h', label: 'Bon', desc: 'Combat le creux, impact minimal', color: '#4ECDC4' },
              { time: '18h–19h', label: 'Neutre', desc: 'Impact modéré — fais-le avant 19h', color: '#F59E0B' },
              { time: '19h+', label: 'À éviter', desc: 'Mélatonine -40%, endormissement +1h', color: '#EF4444' },
            ].map(({ time, label, desc, color }) => (
              <div key={time} className="flex items-center gap-3">
                <span className="text-xs font-bold w-14 text-white/60 flex-shrink-0">{time}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-bold" style={{ color }}>{label}</span>
                  </div>
                  <p className="text-xs text-white/30">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recovery tips */}
        <Card delay={0.15} gradient="stress">
          <div className="flex items-center gap-2 mb-3">
            <Wind size={16} style={{ color: '#8B5CF6' }} />
            <p className="text-sm font-bold text-white">Récupération rapide</p>
          </div>
          <div className="space-y-2">
            {[
              { text: '4-7-8 : inspire 4s, retiens 7s, expire 8s', impact: '-15% cortisol' },
              { text: 'Marche dehors 10min', impact: '+8pts énergie' },
              { text: 'Sieste 17min (sans aller plus loin)', impact: '+35pts énergie' },
            ].map(({ text, impact }) => (
              <div key={text} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#8B5CF6' }} />
                <span className="text-xs text-white/60 flex-1">{text}</span>
                <span className="text-xs font-bold" style={{ color: '#4ECDC4' }}>{impact}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Stress modal */}
      <AnimatePresence>
        {showStressAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end"
            style={{ background: 'rgba(0,0,0,0.6)' }}
            onClick={() => setShowStressAdd(false)}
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
              <h3 className="text-lg font-bold text-white mb-2">Logger un stress</h3>
              <p className="text-xs text-white/40 mb-4">Heure : {timeLabel(stressTime)}</p>
              <input
                type="range" min={7} max={22} step={0.5}
                value={stressTime}
                onChange={e => setStressTime(parseFloat(e.target.value))}
                className="w-full accent-pink-500 mb-6"
              />
              <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Intensité</p>
              <div className="grid grid-cols-2 gap-2">
                {stressOptions.map(({ label, intensity, color, emoji }) => (
                  <button
                    key={label}
                    onClick={() => {
                      addStressEvent({ time: stressTime, intensity });
                      setShowStressAdd(false);
                    }}
                    className="flex items-center gap-2.5 rounded-2xl px-4 py-3 tap-highlight-none"
                    style={{ background: `${color}15`, border: `1px solid ${color}30` }}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <span className="text-sm font-semibold" style={{ color }}>{label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Exercise modal */}
      <AnimatePresence>
        {showExerciseAdd && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end"
            style={{ background: 'rgba(0,0,0,0.6)' }}
            onClick={() => setShowExerciseAdd(false)}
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
              <h3 className="text-lg font-bold text-white mb-2">Logger une séance</h3>
              <p className="text-xs text-white/40 mb-1">Heure : {timeLabel(exerciseTime)}</p>
              <input
                type="range" min={5} max={22} step={0.5}
                value={exerciseTime}
                onChange={e => setExerciseTime(parseFloat(e.target.value))}
                className="w-full accent-teal-400 mb-5"
              />
              <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Type de séance</p>
              <div className="grid grid-cols-2 gap-2">
                {exerciseOptions.map(({ label, intensity, emoji, melatoninImpact }) => (
                  <button
                    key={label}
                    onClick={() => {
                      setExercise({ time: exerciseTime, intensity: intensity as 'low' | 'moderate' | 'high', duration: 45 });
                      setShowExerciseAdd(false);
                    }}
                    className="flex items-center gap-2 rounded-2xl px-3 py-3 tap-highlight-none text-left"
                    style={{ background: 'var(--bg-elevated)', border: '1px solid rgba(255,255,255,0.08)' }}
                  >
                    <span className="text-xl">{emoji}</span>
                    <div>
                      <p className="text-xs font-semibold text-white">{label}</p>
                      <p className="text-xs text-white/30">-{melatoninImpact}% méla.</p>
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
