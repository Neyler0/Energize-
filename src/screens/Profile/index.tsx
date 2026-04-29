import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Moon, Zap, Clock, ChevronRight, Watch, Smartphone, RotateCcw } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Card } from '../../components/ui/Card';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { calcSleepDebt } from '../../lib/energyEngine';

function timeLabel(hour: number) {
  const h = Math.floor(hour) % 24;
  const m = Math.round((hour % 1) * 60);
  const ampm = h < 12 ? 'AM' : 'PM';
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${m.toString().padStart(2, '0')} ${ampm}`;
}

const wearables = [
  { name: 'Apple Watch', icon: '⌚', connected: false },
  { name: 'Oura Ring', icon: '💍', connected: false },
  { name: 'Garmin', icon: '🟢', connected: false },
  { name: 'Fitbit', icon: '🔵', connected: false },
];

export function Profile() {
  const { profile, updateProfile, userName, setUserName, sleepHistory, setOnboardingComplete, caffeineToday, clearCaffeineToday, clearMealsToday, clearStressToday } = useAppStore();
  const [editName, setEditName] = useState(false);
  const [nameVal, setNameVal] = useState(userName);

  const sleepDebt = calcSleepDebt(sleepHistory, profile.sleepNeed);
  const avgSleep = sleepHistory.slice(-7).reduce((s, e) => s + e.duration, 0) / Math.min(7, sleepHistory.length);

  const stats = [
    { label: 'Dette sommeil', value: `${sleepDebt.toFixed(1)}h`, color: sleepDebt > 2 ? '#EF4444' : '#10B981' },
    { label: 'Moy. sommeil (7j)', value: `${avgSleep.toFixed(1)}h`, color: '#F59E0B' },
    { label: 'Caféine auj.', value: `${caffeineToday.reduce((s, e) => s + e.dose, 0)} mg`, color: '#7C6EFF' },
  ];

  const chronotypeEmoji = profile.chronotype === 'early' ? '🌅' : profile.chronotype === 'late' ? '🌙' : '☀️';
  const chronotypeLabel = profile.chronotype === 'early' ? 'Lève-tôt' : profile.chronotype === 'late' ? 'Couche-tard' : 'Normal';

  return (
    <div className="h-full flex flex-col pt-14">
      <div className="px-5 pt-2 pb-3">
        <p className="text-xs text-white/40 font-semibold uppercase tracking-wider">Mon profil</p>
        <h1 className="text-xl font-bold text-white">Paramètres</h1>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-none px-4 pb-28 space-y-3">

        {/* Profile card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl p-5"
          style={{ background: 'var(--bg-card)', border: '1px solid rgba(124,110,255,0.2)' }}
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-3xl gradient-energy flex items-center justify-center shadow-lg"
              style={{ boxShadow: '0 4px 20px rgba(124,110,255,0.3)' }}>
              <User size={28} className="text-white" />
            </div>
            <div className="flex-1">
              {editName ? (
                <input
                  autoFocus
                  type="text"
                  value={nameVal}
                  onChange={e => setNameVal(e.target.value)}
                  onBlur={() => { setUserName(nameVal); setEditName(false); }}
                  onKeyDown={e => e.key === 'Enter' && (setUserName(nameVal), setEditName(false))}
                  className="text-xl font-bold text-white bg-transparent outline-none border-b border-white/20 w-full"
                />
              ) : (
                <button onClick={() => setEditName(true)} className="tap-highlight-none text-left">
                  <p className="text-xl font-bold text-white">{userName || 'Mon profil'}</p>
                  <p className="text-xs text-white/40">Appuie pour modifier</p>
                </button>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-sm">{chronotypeEmoji}</span>
                <span className="text-xs text-white/50">{chronotypeLabel}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2">
            {stats.map(({ label, value, color }) => (
              <div key={label} className="text-center rounded-2xl p-2.5"
                style={{ background: 'rgba(255,255,255,0.04)' }}>
                <p className="text-sm font-bold" style={{ color }}>{value}</p>
                <p className="text-[10px] text-white/30 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Sleep settings */}
        <Card delay={0.05} gradient="sleep">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Sommeil</p>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-sm text-white/70">Réveil</span>
                <span className="text-sm font-bold text-white">{timeLabel(profile.wakeTime)}</span>
              </div>
              <input
                type="range" min={4} max={10} step={0.5}
                value={profile.wakeTime}
                onChange={e => updateProfile({ wakeTime: parseFloat(e.target.value) })}
                className="w-full accent-amber-400"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-sm text-white/70">Coucher</span>
                <span className="text-sm font-bold text-white">{timeLabel(profile.sleepTime)}</span>
              </div>
              <input
                type="range" min={20} max={26} step={0.5}
                value={profile.sleepTime > 12 ? profile.sleepTime : profile.sleepTime + 24}
                onChange={e => updateProfile({ sleepTime: parseFloat(e.target.value) % 24 })}
                className="w-full accent-amber-400"
              />
            </div>
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-sm text-white/70">Besoin de sommeil</span>
                <span className="text-sm font-bold text-white">{profile.sleepNeed}h</span>
              </div>
              <input
                type="range" min={6} max={10} step={0.5}
                value={profile.sleepNeed}
                onChange={e => updateProfile({ sleepNeed: parseFloat(e.target.value) })}
                className="w-full accent-amber-400"
              />
            </div>
          </div>
        </Card>

        {/* Caffeine settings */}
        <Card delay={0.08} gradient="energy">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Caféine</p>
          <div>
            <div className="flex justify-between mb-1.5">
              <span className="text-sm text-white/70">Demi-vie estimée</span>
              <span className="text-sm font-bold text-gradient-energy">{profile.caffeineHalfLife}h</span>
            </div>
            <input
              type="range" min={3} max={8} step={0.5}
              value={profile.caffeineHalfLife}
              onChange={e => updateProfile({ caffeineHalfLife: parseFloat(e.target.value) })}
              className="w-full accent-violet-500"
            />
            <p className="text-xs text-white/30 mt-2">
              {profile.caffeineHalfLife <= 4 ? 'Métabolisme rapide — peut prendre du café plus tard' :
               profile.caffeineHalfLife >= 6.5 ? 'Métabolisme lent — coupe tôt, avant 12h' :
               'Métabolisme normal — coupe avant 13h-14h'}
            </p>
          </div>
        </Card>

        {/* Chronotype */}
        <Card delay={0.1} gradient="none">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Chronotype</p>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'early', label: 'Lève-tôt', emoji: '🌅' },
              { id: 'normal', label: 'Normal', emoji: '☀️' },
              { id: 'late', label: 'Couche-tard', emoji: '🌙' },
            ].map(({ id, label, emoji }) => (
              <button
                key={id}
                onClick={() => updateProfile({ chronotype: id as 'early' | 'normal' | 'late' })}
                className="rounded-2xl py-3 text-center tap-highlight-none transition-all"
                style={{
                  background: profile.chronotype === id ? 'rgba(124,110,255,0.15)' : 'rgba(255,255,255,0.04)',
                  border: profile.chronotype === id ? '1px solid rgba(124,110,255,0.3)' : '1px solid transparent',
                }}
              >
                <div className="text-xl mb-1">{emoji}</div>
                <p className="text-xs font-semibold" style={{ color: profile.chronotype === id ? '#7C6EFF' : 'rgba(255,255,255,0.5)' }}>
                  {label}
                </p>
              </button>
            ))}
          </div>
        </Card>

        {/* Wearables */}
        <Card delay={0.12} gradient="none">
          <p className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-3">Objets connectés</p>
          <div className="space-y-2">
            {wearables.map(({ name, icon, connected }) => (
              <div key={name} className="flex items-center justify-between rounded-2xl px-3 py-3"
                style={{ background: 'rgba(255,255,255,0.04)' }}>
                <div className="flex items-center gap-3">
                  <span className="text-xl">{icon}</span>
                  <span className="text-sm text-white/70">{name}</span>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                  style={{
                    background: connected ? 'rgba(16,185,129,0.2)' : 'rgba(255,255,255,0.08)',
                    color: connected ? '#10B981' : 'rgba(255,255,255,0.3)',
                  }}>
                  {connected ? 'Connecté' : 'Connecter'}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* Reset today */}
        <button
          onClick={() => { clearCaffeineToday(); clearMealsToday(); clearStressToday(); }}
          className="w-full rounded-2xl py-3 flex items-center justify-center gap-2 tap-highlight-none"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', color: '#EF4444' }}
        >
          <RotateCcw size={14} />
          <span className="text-sm font-semibold">Réinitialiser les données du jour</span>
        </button>

        {/* App info */}
        <div className="text-center pb-4">
          <div className="flex items-center justify-center gap-2 mb-1">
            <Zap size={14} style={{ color: '#7C6EFF' }} fill="#7C6EFF" />
            <span className="text-sm font-bold text-gradient-energy">Energize!</span>
          </div>
          <p className="text-xs text-white/20">Version 1.0 — Science-based energy</p>
          <p className="text-xs text-white/15 mt-0.5">Based on Borbély (1982) Two-Process Model</p>
        </div>
      </div>
    </div>
  );
}
