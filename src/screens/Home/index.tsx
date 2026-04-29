import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ChevronRight, Sun, Coffee, Moon, Zap, Droplets, TrendingUp, Wind } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calcSleepDebt, energyReadiness, getEnergyZone, caffeineAtTime } from '../../lib/energyEngine';
import { EnergyCurve } from '../../components/charts/EnergyCurve';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Card } from '../../components/ui/Card';

function timeLabel(hour: number) {
  const h = Math.floor(hour);
  const m = Math.round((hour % 1) * 60);
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}

const recommendations = [
  {
    id: 1,
    icon: Sun,
    color: '#F59E0B',
    title: 'Lumière matinale',
    desc: '10 min dehors → +12pts d\'énergie',
    action: 'Fait !',
  },
  {
    id: 2,
    icon: Wind,
    color: '#4ECDC4',
    title: 'Sieste stratégique',
    desc: '17 min à 14h → +35pts à 15h',
    action: 'Programmer',
  },
  {
    id: 3,
    icon: Coffee,
    color: '#7C6EFF',
    title: 'Dernière caféine',
    desc: 'Coupe à 13h pour dormir à 23h',
    action: 'Compris',
  },
  {
    id: 4,
    icon: Moon,
    color: '#8B5CF6',
    title: 'Mode nuit',
    desc: 'Active à 21h pour +20% de mélatonine',
    action: 'Activer',
  },
];

export function Home() {
  const { profile, sleepHistory, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight, userName, setMorningLight, setActiveTab } = useAppStore();
  const [doneRecs, setDoneRecs] = useState<number[]>([]);

  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const greeting = currentHour < 12 ? 'Bonjour' : currentHour < 18 ? 'Bon après-midi' : 'Bonsoir';

  const sleepDebt = useMemo(() => calcSleepDebt(sleepHistory, profile.sleepNeed), [sleepHistory, profile.sleepNeed]);

  const currentEnergy = useMemo(() => energyReadiness({
    hourOfDay: currentHour,
    profile,
    sleepDebt,
    caffeineEntries: caffeineToday,
    meals: mealsToday,
    stressEvents: stressToday,
    hrv: hrvToday,
    hadMorningLight,
  }), [currentHour, profile, sleepDebt, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight]);

  const energyZone = getEnergyZone(currentEnergy);

  const caffeineNow = useMemo(() =>
    caffeineAtTime(caffeineToday, currentHour, profile.caffeineHalfLife),
    [caffeineToday, currentHour, profile.caffeineHalfLife]
  );

  const lastSleep = sleepHistory[sleepHistory.length - 1];
  const sleepScore = lastSleep ? Math.round(lastSleep.quality * 100) : 0;

  // Next focus peak (find next local max in energy curve)
  const nextPeakHour = useMemo(() => {
    let best = { hour: currentHour + 1, energy: 0 };
    for (let h = currentHour + 0.5; h < currentHour + 12; h += 0.5) {
      const e = energyReadiness({ hourOfDay: h % 24, profile, sleepDebt, caffeineEntries: caffeineToday, meals: mealsToday, stressEvents: stressToday, hrv: hrvToday, hadMorningLight });
      if (e > best.energy) best = { hour: h % 24, energy: e };
    }
    return best;
  }, [currentHour, profile, sleepDebt, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight]);

  return (
    <div className="h-full flex flex-col pt-14">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-2 pb-3">
        <div>
          <p className="text-xs text-white/40 font-medium uppercase tracking-wider">{greeting}</p>
          <h1 className="text-xl font-bold text-white">{userName || 'Toi'} 👋</h1>
        </div>
        <button className="w-9 h-9 rounded-full flex items-center justify-center tap-highlight-none"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Bell size={16} className="text-white/60" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto scrollbar-none px-4 pb-28 space-y-3">

        {/* HERO: Energy card with 24h curve */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl overflow-hidden"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,110,255,0.2)' }}
        >
          {/* Card top */}
          <div className="px-5 pt-5 pb-2 flex items-start justify-between">
            <div>
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-1">Énergie maintenant</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold text-gradient-energy">{Math.round(currentEnergy)}</span>
                <span className="text-white/40 text-lg">/100</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full" style={{ background: energyZone.color }} />
                <span className="text-sm font-semibold" style={{ color: energyZone.color }}>{energyZone.zone}</span>
                <span className="text-xs text-white/30">— {energyZone.description}</span>
              </div>
            </div>
            <ProgressRing
              value={currentEnergy}
              size={68}
              strokeWidth={7}
              color="gradient"
              glow
            >
              <span className="text-sm font-bold text-white">{Math.round(currentEnergy)}%</span>
            </ProgressRing>
          </div>

          {/* Energy curve */}
          <div className="px-2 pb-1">
            <EnergyCurve height={130} showLabels />
          </div>

          {/* Peak prediction */}
          <div className="px-5 pb-4">
            <div className="flex items-center gap-2 rounded-xl px-3 py-2"
              style={{ background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.15)' }}>
              <TrendingUp size={14} style={{ color: '#7C6EFF' }} />
              <span className="text-xs text-white/60">
                Prochain pic à <strong className="text-white">{timeLabel(nextPeakHour.hour)}</strong>
                {' '}— <span style={{ color: '#4ECDC4' }}>{Math.round(nextPeakHour.energy)}pts</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Quick stats row */}
        <div className="grid grid-cols-3 gap-2">
          {/* Sleep debt */}
          <Card delay={0.05} padding="p-3.5" gradient="sleep" onClick={() => setActiveTab('sleep')}>
            <div className="flex flex-col">
              <Moon size={18} style={{ color: '#F59E0B' }} className="mb-2" />
              <span className="text-xl font-bold text-white">{sleepDebt.toFixed(1)}h</span>
              <span className="text-[10px] text-white/40 mt-0.5">Dette sommeil</span>
            </div>
          </Card>

          {/* Caffeine */}
          <Card delay={0.08} padding="p-3.5" gradient="energy" onClick={() => setActiveTab('caffeine')}>
            <div className="flex flex-col">
              <Coffee size={18} style={{ color: '#7C6EFF' }} className="mb-2" />
              <span className="text-xl font-bold text-white">{Math.round(caffeineNow)}</span>
              <span className="text-[10px] text-white/40 mt-0.5">mg caféine</span>
            </div>
          </Card>

          {/* HRV / Stress */}
          <Card delay={0.11} padding="p-3.5" gradient="stress" onClick={() => setActiveTab('stress')}>
            <div className="flex flex-col">
              <Droplets size={18} style={{ color: '#EC4899' }} className="mb-2" />
              <span className="text-xl font-bold text-white">{hrvToday ?? '--'}</span>
              <span className="text-[10px] text-white/40 mt-0.5">HRV ms</span>
            </div>
          </Card>
        </div>

        {/* Sleep quality */}
        <Card delay={0.12} gradient="sleep" onClick={() => setActiveTab('sleep')}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-1">Cette nuit</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{lastSleep?.duration.toFixed(1)}h</span>
                <span className="text-white/40 text-sm">de sommeil</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="h-full rounded-full" style={{ width: `${sleepScore}%`, background: 'linear-gradient(90deg, #F59E0B, #EF4444)' }} />
                </div>
                <span className="text-xs font-bold" style={{ color: '#F59E0B' }}>Qualité {sleepScore}%</span>
              </div>
            </div>
            <div className="text-right">
              <ChevronRight size={18} className="text-white/20" />
            </div>
          </div>
        </Card>

        {/* Morning light toggle */}
        {!hadMorningLight && currentHour < 11 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl p-4 flex items-center justify-between"
            style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
                style={{ background: 'rgba(245,158,11,0.2)' }}>
                <Sun size={20} style={{ color: '#F59E0B' }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Lumière matinale</p>
                <p className="text-xs text-white/40">+8pts, mélatonine avancée</p>
              </div>
            </div>
            <button
              onClick={() => setMorningLight(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold tap-highlight-none"
              style={{ background: '#F59E0B', color: 'white' }}
            >
              Fait !
            </button>
          </motion.div>
        )}

        {/* Recommendations */}
        <div>
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2 px-1">Recommandations</p>
          <div className="space-y-2">
            <AnimatePresence>
              {recommendations.filter(r => !doneRecs.includes(r.id)).map(({ id, icon: Icon, color, title, desc, action }) => (
                <motion.div
                  key={id}
                  layout
                  exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                  className="rounded-3xl p-4 flex items-center gap-3"
                  style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{ background: `${color}18` }}>
                    <Icon size={20} style={{ color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{title}</p>
                    <p className="text-xs text-white/40 truncate">{desc}</p>
                  </div>
                  <button
                    onClick={() => setDoneRecs(d => [...d, id])}
                    className="flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold tap-highlight-none"
                    style={{ background: `${color}20`, color }}
                  >
                    {action}
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Insights teaser */}
        <Card delay={0.2} gradient="energy" onClick={() => setActiveTab('caffeine')}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl gradient-energy flex items-center justify-center">
              <Zap size={18} className="text-white" fill="white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Ton énergie cette semaine</p>
              <p className="text-xs text-white/40">Vois tes tendances et optimise</p>
            </div>
            <ChevronRight size={18} className="text-white/20 ml-auto" />
          </div>
        </Card>
      </div>
    </div>
  );
}
