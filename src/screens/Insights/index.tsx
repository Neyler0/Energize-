import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Zap, Moon, Coffee, Activity, Award } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { calcSleepDebt, energyReadiness } from '../../lib/energyEngine';
import { Card } from '../../components/ui/Card';

function WeeklyEnergyBars() {
  const { profile, sleepHistory, caffeineToday, mealsToday, stressToday, hrvToday, hadMorningLight } = useAppStore();
  const sleepDebt = calcSleepDebt(sleepHistory, profile.sleepNeed);

  // Generate daily energy average for last 7 days (approximate via midday score)
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const todayFr = (new Date().getDay() + 6) % 7;

  const weekData = sleepHistory.slice(-7).map((entry, i) => {
    // Use a simplified energy estimate per day
    const dayDebt = Math.max(0, profile.sleepNeed - entry.duration * entry.quality);
    const e = energyReadiness({
      hourOfDay: 10, // Morning peak hour for comparison
      profile,
      sleepDebt: dayDebt,
      caffeineEntries: [],
      meals: [],
      stressEvents: [],
      hrv: hrvToday,
      hadMorningLight: i === 6 ? hadMorningLight : false,
    });
    const dayIdx = (todayFr - (sleepHistory.slice(-7).length - 1 - i) + 7) % 7;
    return { dayLabel: days[dayIdx], energy: Math.round(e), sleep: entry.duration, quality: entry.quality };
  });

  const maxH = 80;

  return (
    <div className="flex items-end justify-between gap-1.5">
      {weekData.map((d, i) => {
        const barH = Math.max(4, Math.round((d.energy / 100) * maxH));
        const isToday = i === weekData.length - 1;
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[9px] font-bold" style={{ color: isToday ? '#7C6EFF' : 'rgba(255,255,255,0.3)' }}>
              {d.energy}
            </span>
            <div className="w-full rounded-xl overflow-hidden" style={{ height: maxH, background: 'rgba(255,255,255,0.05)' }}>
              <div
                className="w-full rounded-xl"
                style={{
                  height: barH,
                  marginTop: maxH - barH,
                  background: isToday
                    ? 'linear-gradient(180deg, #7C6EFF, #4ECDC4)'
                    : `rgba(124,110,255,${0.25 + (i / 7) * 0.4})`,
                }}
              />
            </div>
            <span className="text-[9px]" style={{ color: isToday ? '#7C6EFF' : 'rgba(255,255,255,0.3)' }}>{d.dayLabel}</span>
          </div>
        );
      })}
    </div>
  );
}

export function Insights() {
  const { sleepHistory, caffeineToday, profile, stressToday, hrvToday } = useAppStore();

  const sleepDebt = useMemo(() => calcSleepDebt(sleepHistory, profile.sleepNeed), [sleepHistory, profile.sleepNeed]);
  const last7 = sleepHistory.slice(-7);
  const avgSleep = last7.length > 0 ? last7.reduce((s, e) => s + e.duration, 0) / last7.length : 0;
  const avgQuality = last7.length > 0 ? last7.reduce((s, e) => s + e.quality, 0) / last7.length : 0;
  const totalCaffeine = caffeineToday.reduce((s, e) => s + e.dose, 0);

  const insights = [
    {
      icon: Moon,
      color: '#F59E0B',
      title: 'Sommeil',
      value: `${avgSleep.toFixed(1)}h`,
      sub: `moy. 7 jours`,
      trend: avgSleep >= profile.sleepNeed ? 'up' : 'down',
      trendText: avgSleep >= profile.sleepNeed ? 'Objectif atteint' : `-${(profile.sleepNeed - avgSleep).toFixed(1)}h vs objectif`,
    },
    {
      icon: Zap,
      color: '#7C6EFF',
      title: 'Qualité sommeil',
      value: `${Math.round(avgQuality * 100)}%`,
      sub: 'moyenne pondérée',
      trend: avgQuality >= 0.7 ? 'up' : 'down',
      trendText: avgQuality >= 0.7 ? 'Bonne récupération' : 'Qualité à améliorer',
    },
    {
      icon: Coffee,
      color: '#4ECDC4',
      title: 'Caféine',
      value: `${totalCaffeine} mg`,
      sub: "aujourd'hui",
      trend: totalCaffeine <= 200 ? 'up' : 'down',
      trendText: totalCaffeine <= 200 ? 'Niveau optimal' : 'Dépasse 200 mg recommandé',
    },
    {
      icon: Activity,
      color: '#EC4899',
      title: 'HRV',
      value: `${hrvToday ?? '--'} ms`,
      sub: 'ce matin',
      trend: (hrvToday ?? 0) >= 50 ? 'up' : 'down',
      trendText: (hrvToday ?? 0) >= 50 ? 'SNV récupéré' : 'SNV sous pression',
    },
  ];

  const score = Math.round(
    (avgSleep / profile.sleepNeed) * 25 +
    avgQuality * 25 +
    (totalCaffeine <= 200 ? 25 : Math.max(0, 25 - (totalCaffeine - 200) / 20)) +
    ((hrvToday ?? 0) >= 50 ? 25 : ((hrvToday ?? 0) / 50) * 25)
  );

  return (
    <div className="h-full flex flex-col pt-14">
      <div className="flex items-center justify-between px-5 pt-2 pb-3">
        <div>
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Tableau de bord</p>
          <h1 className="text-xl font-bold text-white">Insights</h1>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl"
          style={{ background: 'rgba(124,110,255,0.12)', border: '1px solid rgba(124,110,255,0.2)' }}>
          <Award size={14} style={{ color: '#7C6EFF' }} />
          <span className="text-sm font-bold" style={{ color: '#7C6EFF' }}>{score}/100</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none px-4 pb-28 space-y-3">

        {/* Weekly energy chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-5"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,110,255,0.2)' }}
        >
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-4">Énergie cette semaine</p>
          <WeeklyEnergyBars />
          <div className="flex items-center gap-2 mt-3">
            <div className="w-3 h-3 rounded-sm" style={{ background: 'linear-gradient(135deg, #7C6EFF, #4ECDC4)' }} />
            <span className="text-xs text-white/30">Score d'énergie estimé (10h du matin)</span>
          </div>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-2">
          {insights.map(({ icon: Icon, color, title, value, sub, trend, trendText }, i) => (
            <Card key={title} delay={0.05 + i * 0.04} padding="p-4" gradient="none">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
                  <Icon size={14} style={{ color }} />
                </div>
                <span className="text-xs text-white/40">{title}</span>
              </div>
              <p className="text-2xl font-bold text-white">{value}</p>
              <p className="text-[10px] text-white/30 mb-1.5">{sub}</p>
              <div className="flex items-center gap-1">
                {trend === 'up'
                  ? <TrendingUp size={10} style={{ color: '#10B981' }} />
                  : <TrendingDown size={10} style={{ color: '#EF4444' }} />}
                <span className="text-[10px] font-medium"
                  style={{ color: trend === 'up' ? '#10B981' : '#EF4444' }}>
                  {trendText}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Sleep debt recovery */}
        <Card delay={0.18} gradient="sleep">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Récupération de dette</p>
          <div className="space-y-2">
            {last7.map((entry, i) => {
              const deficit = Math.max(0, profile.sleepNeed - entry.duration);
              const pct = (entry.duration / profile.sleepNeed) * 100;
              const color = deficit === 0 ? '#10B981' : deficit < 1 ? '#F59E0B' : '#EF4444';
              const todayFr = (new Date().getDay() + 6) % 7;
              const dIdx = (todayFr - (last7.length - 1 - i) + 7) % 7;
              const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
              return (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-xs text-white/40 w-8">{dayNames[dIdx]}</span>
                  <div className="flex-1 h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div className="h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, pct)}%`, background: color }} />
                  </div>
                  <span className="text-xs font-semibold w-10 text-right" style={{ color }}>
                    {entry.duration.toFixed(1)}h
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <span className="text-xs text-white/40">Dette totale :</span>
            <span className="text-sm font-bold" style={{ color: sleepDebt > 2 ? '#EF4444' : '#10B981' }}>
              {sleepDebt.toFixed(1)}h
            </span>
            <span className="text-xs text-white/30 ml-auto">
              ≈ {Math.ceil(sleepDebt / 0.85)} nuit(s) de récupération
            </span>
          </div>
        </Card>

        {/* Science note */}
        <div className="rounded-2xl px-4 py-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
          <p className="text-[11px] text-white/25 leading-relaxed text-center">
            Basé sur le modèle à deux processus de Borbély (1982), la pharmacocinétique de Fredholm (1999) et le modèle HPA de Tsigos (2002)
          </p>
        </div>
      </div>
    </div>
  );
}
