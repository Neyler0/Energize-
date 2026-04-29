import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, ChevronRight, Sun, Coffee, Moon, Zap, Droplets, TrendingUp, Wind, Utensils, Check, X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calcSleepDebt, energyReadiness, getEnergyZone, caffeineAtTime } from '../../lib/energyEngine';
import { EnergyCurve } from '../../components/charts/EnergyCurve';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Card } from '../../components/ui/Card';

function timeLabel(hour: number) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour % 1) * 60);
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}

interface Recommendation {
  id: number;
  icon: typeof Sun;
  color: string;
  title: string;
  desc: string;
  action: string;
}

export function Home() {
  const {
    profile, sleepHistory, caffeineToday, mealsToday, stressToday,
    hrvToday, hadMorningLight, userName, setMorningLight, setActiveTab, addMealEntry,
  } = useAppStore();

  const [doneRecs, setDoneRecs] = useState<number[]>([]);
  const [showMealModal, setShowMealModal] = useState(false);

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

  const nextPeakHour = useMemo(() => {
    let best = { hour: currentHour + 1, energy: 0 };
    for (let h = currentHour + 0.5; h < currentHour + 12; h += 0.5) {
      const e = energyReadiness({
        hourOfDay: h % 24, profile, sleepDebt,
        caffeineEntries: caffeineToday, meals: mealsToday,
        stressEvents: stressToday, hrv: hrvToday, hadMorningLight,
      });
      if (e > best.energy) best = { hour: h % 24, energy: e };
    }
    return best;
  }, [currentHour, profile, sleepDebt, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight]);

  // Build dynamic recommendations based on state
  const recommendations = useMemo((): Recommendation[] => {
    const recs: Recommendation[] = [];
    if (!hadMorningLight && currentHour < 11) {
      recs.push({ id: 1, icon: Sun, color: '#F59E0B', title: 'Lumière matinale', desc: '10 min dehors → +12 pts énergie ce matin', action: 'Fait !' });
    }
    if (currentEnergy < 45 && currentHour >= 13 && currentHour <= 15) {
      recs.push({ id: 2, icon: Wind, color: '#4ECDC4', title: 'Sieste stratégique', desc: '17 min maintenant → +35 pts à la sortie', action: 'Partir' });
    }
    const lastCoffee = caffeineToday[caffeineToday.length - 1];
    if (lastCoffee && currentHour > (profile.sleepTime - profile.caffeineHalfLife * 2)) {
      recs.push({ id: 3, icon: Coffee, color: '#7C6EFF', title: 'Stop caféine', desc: `Dernière prise → risque sur ton sommeil à ${timeLabel(profile.sleepTime)}`, action: 'Compris' });
    }
    if (sleepDebt > 1.5) {
      recs.push({ id: 4, icon: Moon, color: '#8B5CF6', title: 'Dette de sommeil', desc: `${sleepDebt.toFixed(1)}h à récupérer — couche-toi 30 min plus tôt ce soir`, action: 'Noté' });
    }
    if (mealsToday.length === 0 && currentHour > 8) {
      recs.push({ id: 5, icon: Utensils, color: '#10B981', title: 'Logger ton repas', desc: 'Tes repas impactent directement ta courbe d\'énergie', action: 'Logger' });
    }
    // Always at least one rec
    if (recs.length === 0) {
      recs.push({ id: 6, icon: Zap, color: '#7C6EFF', title: 'Excellent niveau !', desc: `Pic d\'énergie prévu à ${timeLabel(nextPeakHour.hour)} — planifie tes tâches importantes`, action: 'Top !' });
    }
    return recs;
  }, [hadMorningLight, currentHour, currentEnergy, caffeineToday, sleepDebt, mealsToday, profile, nextPeakHour]);

  const visibleRecs = recommendations.filter(r => !doneRecs.includes(r.id));

  const handleRecAction = (rec: Recommendation) => {
    if (rec.id === 1) setMorningLight(true);
    if (rec.id === 5) setShowMealModal(true);
    else setDoneRecs(d => [...d, rec.id]);
  };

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

        {/* HERO: Energy card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl overflow-hidden"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,110,255,0.2)' }}
        >
          <div className="px-5 pt-5 pb-2 flex items-start justify-between">
            <div>
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-1">Énergie maintenant</p>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold text-gradient-energy">{Math.round(currentEnergy)}</span>
                <span className="text-white/40 text-lg">/100</span>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: energyZone.color }} />
                <span className="text-sm font-semibold" style={{ color: energyZone.color }}>{energyZone.zone}</span>
                <span className="text-xs text-white/30">— {energyZone.description}</span>
              </div>
            </div>
            <ProgressRing value={currentEnergy} size={68} strokeWidth={7} color="gradient" glow>
              <span className="text-sm font-bold text-white">{Math.round(currentEnergy)}%</span>
            </ProgressRing>
          </div>

          <div className="px-2 pb-1">
            <EnergyCurve height={130} showLabels />
          </div>

          <div className="px-5 pb-4">
            <div className="flex items-center gap-2 rounded-xl px-3 py-2"
              style={{ background: 'rgba(124,110,255,0.1)', border: '1px solid rgba(124,110,255,0.15)' }}>
              <TrendingUp size={14} style={{ color: '#7C6EFF' }} />
              <span className="text-xs text-white/60">
                Prochain pic à <strong className="text-white">{timeLabel(nextPeakHour.hour)}</strong>
                {' '}— <span style={{ color: '#4ECDC4' }}>{Math.round(nextPeakHour.energy)} pts</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-2">
          <Card delay={0.05} padding="p-3.5" gradient="sleep" onClick={() => setActiveTab('sleep')}>
            <Moon size={18} style={{ color: '#F59E0B' }} className="mb-2" />
            <span className="text-xl font-bold text-white">{sleepDebt.toFixed(1)}h</span>
            <p className="text-[10px] text-white/40 mt-0.5">Dette sommeil</p>
          </Card>
          <Card delay={0.08} padding="p-3.5" gradient="energy" onClick={() => setActiveTab('caffeine')}>
            <Coffee size={18} style={{ color: '#7C6EFF' }} className="mb-2" />
            <span className="text-xl font-bold text-white">{Math.round(caffeineNow)}</span>
            <p className="text-[10px] text-white/40 mt-0.5">mg caféine</p>
          </Card>
          <Card delay={0.11} padding="p-3.5" gradient="stress" onClick={() => setActiveTab('stress')}>
            <Droplets size={18} style={{ color: '#EC4899' }} className="mb-2" />
            <span className="text-xl font-bold text-white">{hrvToday ?? '--'}</span>
            <p className="text-[10px] text-white/40 mt-0.5">HRV ms</p>
          </Card>
        </div>

        {/* Sleep quality card */}
        <Card delay={0.12} gradient="sleep" onClick={() => setActiveTab('sleep')}>
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-1">Cette nuit</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white">{lastSleep ? lastSleep.duration.toFixed(1) : '--'}h</span>
                <span className="text-white/40 text-sm">de sommeil</span>
              </div>
              <div className="flex items-center gap-3 mt-2">
                <div className="flex-1 h-1.5 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${sleepScore}%`, background: 'linear-gradient(90deg, #F59E0B, #EF4444)' }} />
                </div>
                <span className="text-xs font-bold" style={{ color: '#F59E0B' }}>Qualité {sleepScore}%</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-white/20 ml-3" />
          </div>
        </Card>

        {/* Morning light banner */}
        {!hadMorningLight && currentHour < 11 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl p-4 flex items-center justify-between"
            style={{ background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)' }}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.2)' }}>
                <Sun size={20} style={{ color: '#F59E0B' }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Lumière matinale</p>
                <p className="text-xs text-white/40">+8 pts, mélatonine avancée ce soir</p>
              </div>
            </div>
            <button onClick={() => setMorningLight(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold tap-highlight-none"
              style={{ background: '#F59E0B', color: 'white' }}>
              Fait !
            </button>
          </motion.div>
        )}

        {/* Recommendations */}
        {visibleRecs.length > 0 && (
          <div>
            <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2 px-1">Pour toi maintenant</p>
            <div className="space-y-2">
              <AnimatePresence mode="popLayout">
                {visibleRecs.map((rec) => {
                  const Icon = rec.icon;
                  return (
                    <motion.div
                      key={rec.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.25 }}
                      className="rounded-3xl p-4 flex items-center gap-3"
                      style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.06)' }}
                    >
                      <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
                        style={{ background: `${rec.color}18` }}>
                        <Icon size={20} style={{ color: rec.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{rec.title}</p>
                        <p className="text-xs text-white/40 leading-tight">{rec.desc}</p>
                      </div>
                      <button
                        onClick={() => handleRecAction(rec)}
                        className="flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold tap-highlight-none"
                        style={{ background: `${rec.color}20`, color: rec.color }}>
                        {rec.action}
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* Meals quick log */}
        <Card delay={0.15} gradient="none">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Utensils size={15} style={{ color: '#10B981' }} />
              <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Repas aujourd'hui</p>
            </div>
            <button onClick={() => setShowMealModal(true)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl tap-highlight-none"
              style={{ background: 'rgba(16,185,129,0.15)', color: '#10B981' }}>
              + Ajouter
            </button>
          </div>
          {mealsToday.length === 0 ? (
            <p className="text-xs text-white/25 text-center py-1">Aucun repas — les repas influencent ta courbe</p>
          ) : (
            <div className="flex gap-2 overflow-x-auto scrollbar-none">
              {mealsToday.map((m, i) => {
                const colors = { low: '#10B981', medium: '#F59E0B', high: '#EF4444' };
                const labels = { low: 'IG faible', medium: 'IG moyen', high: 'IG élevé' };
                const emojis = { small: '🥗', medium: '🍽️', large: '🥘' };
                return (
                  <div key={i} className="flex-shrink-0 rounded-xl px-3 py-2 text-center"
                    style={{ background: `${colors[m.glycemicIndex]}12`, border: `1px solid ${colors[m.glycemicIndex]}25` }}>
                    <div className="text-lg">{emojis[m.size]}</div>
                    <p className="text-[10px] font-semibold mt-0.5" style={{ color: colors[m.glycemicIndex] }}>
                      {labels[m.glycemicIndex]}
                    </p>
                    <p className="text-[9px] text-white/30">{timeLabel(m.time)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Meal quick-add modal */}
      <AnimatePresence>
        {showMealModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-end"
            style={{ background: 'rgba(0,0,0,0.65)' }}
            onClick={() => setShowMealModal(false)}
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
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Ajouter un repas</h3>
                <button onClick={() => setShowMealModal(false)}><X size={20} className="text-white/40" /></button>
              </div>
              <p className="text-xs text-white/40 uppercase tracking-wider mb-3">Index glycémique & taille</p>
              <div className="space-y-2">
                {[
                  { gi: 'low' as const, size: 'medium' as const, emoji: '🥗', label: 'Léger — IG faible', desc: 'Salade, protéines, légumes', color: '#10B981' },
                  { gi: 'medium' as const, size: 'medium' as const, emoji: '🍽️', label: 'Équilibré — IG moyen', desc: 'Riz complet, patate douce', color: '#F59E0B' },
                  { gi: 'high' as const, size: 'large' as const, emoji: '🍝', label: 'Copieux — IG élevé', desc: 'Pâtes blanches, pain, sucré', color: '#EF4444' },
                  { gi: 'low' as const, size: 'small' as const, emoji: '🥜', label: 'Snack IG faible', desc: 'Noix, fromage, œuf', color: '#4ECDC4' },
                ].map(({ gi, size, emoji, label, desc, color }) => (
                  <button
                    key={label}
                    onClick={() => {
                      addMealEntry({ time: currentHour, glycemicIndex: gi, size });
                      setShowMealModal(false);
                    }}
                    className="w-full flex items-center gap-3 rounded-2xl px-4 py-3 tap-highlight-none text-left"
                    style={{ background: `${color}10`, border: `1px solid ${color}25` }}
                  >
                    <span className="text-2xl">{emoji}</span>
                    <div>
                      <p className="text-sm font-semibold" style={{ color }}>{label}</p>
                      <p className="text-xs text-white/40">{desc}</p>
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
