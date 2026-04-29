import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Moon, Zap, Activity, Brain, Check } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { Button } from '../../components/ui/Button';

const steps = [
  {
    id: 'welcome',
    title: 'Bienvenue dans\nEnergi',
    titleAccent: 'ze!',
    subtitle: 'La science de ton énergie,\npersonnalisée pour toi.',
    icon: null,
  },
  {
    id: 'science',
    title: 'Science,\npas magie.',
    titleAccent: '',
    subtitle: 'Énergie, sommeil, stress — modélisés avec les recherches les plus récentes sur le rythme circadien.',
    icon: null,
  },
  {
    id: 'profile',
    title: 'Dis-moi\nqui tu es.',
    titleAccent: '',
    subtitle: 'Pour calibrer ton profil énergétique dès le premier jour.',
    icon: null,
  },
  {
    id: 'ready',
    title: 'Tout est\nprêt.',
    titleAccent: '',
    subtitle: 'Ton tableau de bord est configuré. Commence à tracker ton énergie maintenant.',
    icon: null,
  },
];

const features = [
  { icon: Zap, label: 'Courbe d\'énergie 24h', color: '#7C6EFF' },
  { icon: Moon, label: 'Dette de sommeil en temps réel', color: '#F59E0B' },
  { icon: Activity, label: 'Stress & récupération', color: '#EC4899' },
  { icon: Brain, label: 'IA circadienne', color: '#4ECDC4' },
];

const wakeTimes = ['5:00', '5:30', '6:00', '6:30', '7:00', '7:30', '8:00', '8:30', '9:00'];
const chronotypes = [
  { id: 'early', label: '🌅 Lève-tôt', desc: 'Meilleure énergie le matin' },
  { id: 'normal', label: '☀️ Normal', desc: 'Équilibré matin/soir' },
  { id: 'late', label: '🌙 Couche-tard', desc: 'Meilleure énergie le soir' },
];

export function Onboarding() {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selectedWake, setSelectedWake] = useState('7:00');
  const [selectedChronotype, setSelectedChronotype] = useState<'early' | 'normal' | 'late'>('normal');
  const { setOnboardingComplete, setUserName, updateProfile } = useAppStore();

  const next = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      // Save profile
      const [h, m] = selectedWake.split(':').map(Number);
      updateProfile({
        wakeTime: h + m / 60,
        sleepTime: h + m / 60 + 16, // 16h awake
        chronotype: selectedChronotype,
      });
      setUserName(name || 'Toi');
      setOnboardingComplete(true);
    }
  };

  return (
    <div className="h-full flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="flex-1 flex flex-col"
        >
          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="flex-1 flex flex-col justify-between px-6 pt-24 pb-6">
              <div>
                {/* Logo/Brand mark */}
                <div className="mb-8">
                  <div className="w-16 h-16 rounded-3xl gradient-energy flex items-center justify-center mb-6 shadow-lg"
                    style={{ boxShadow: '0 8px 30px rgba(124, 110, 255, 0.4)' }}>
                    <Zap size={32} className="text-white" fill="white" />
                  </div>
                  <h1 className="text-4xl font-bold text-white leading-tight mb-3">
                    Bienvenue dans<br />
                    <span className="text-gradient-energy">Energize!</span>
                  </h1>
                  <p className="text-lg text-white/50 leading-relaxed">
                    La science de ton énergie,{'\n'}personnalisée pour toi.
                  </p>
                </div>

                {/* Features */}
                <div className="grid grid-cols-2 gap-3 mt-8">
                  {features.map(({ icon: Icon, label, color }) => (
                    <div key={label} className="rounded-2xl p-3.5"
                      style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center mb-2"
                        style={{ background: `${color}20` }}>
                        <Icon size={18} style={{ color }} />
                      </div>
                      <p className="text-[13px] text-white/70 font-medium leading-tight">{label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="energy" size="lg" fullWidth onClick={next}>
                Commencer <ChevronRight size={18} className="inline ml-1" />
              </Button>
            </div>
          )}

          {/* Step 1: Science */}
          {step === 1 && (
            <div className="flex-1 flex flex-col justify-between px-6 pt-24 pb-6">
              <div>
                <h2 className="text-3xl font-bold text-white mb-4">
                  Science,<br />pas magie.
                </h2>
                <p className="text-white/50 text-base mb-8 leading-relaxed">
                  Ton énergie est calculée avec le modèle à deux processus de Borbély (1982) — la même base que les meilleures cliniques du sommeil.
                </p>

                {/* Science cards */}
                <div className="space-y-3">
                  {[
                    { title: 'Processus C', desc: 'Rythme circadien — ton horloge interne sur 24h', color: '#7C6EFF' },
                    { title: 'Processus S', desc: 'Pression de sommeil — la dette qui s\'accumule', color: '#F59E0B' },
                    { title: 'Caféine', desc: 'Modèle pharmacocinétique — demi-vie personnalisée', color: '#4ECDC4' },
                    { title: 'Cortisol & HRV', desc: 'Stress et récupération mesurés objectivement', color: '#EC4899' },
                  ].map(({ title, desc, color }) => (
                    <div key={title} className="flex items-center gap-3 rounded-2xl p-3.5"
                      style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="w-2 h-10 rounded-full flex-shrink-0" style={{ background: color }} />
                      <div>
                        <p className="text-[14px] font-semibold text-white">{title}</p>
                        <p className="text-[12px] text-white/40">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="energy" size="lg" fullWidth onClick={next}>
                C'est clair <ChevronRight size={18} className="inline ml-1" />
              </Button>
            </div>
          )}

          {/* Step 2: Profile */}
          {step === 2 && (
            <div className="flex-1 flex flex-col justify-between px-6 pt-20 pb-6 scroll-container">
              <div>
                <h2 className="text-3xl font-bold text-white mb-1">Ton profil</h2>
                <p className="text-white/40 text-sm mb-6">Pour calibrer ton énergie dès le départ</p>

                {/* Name */}
                <div className="mb-5">
                  <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2 block">Prénom</label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Comment t'appelles-tu ?"
                    className="w-full rounded-2xl px-4 py-3.5 text-white text-base outline-none placeholder:text-white/25"
                    style={{ background: 'var(--bg-card)', border: '1px solid rgba(255,255,255,0.10)' }}
                  />
                </div>

                {/* Wake time */}
                <div className="mb-5">
                  <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2 block">Heure de réveil habituelle</label>
                  <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1">
                    {wakeTimes.map(t => (
                      <button
                        key={t}
                        onClick={() => setSelectedWake(t)}
                        className="flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold tap-highlight-none transition-all"
                        style={{
                          background: selectedWake === t ? 'linear-gradient(135deg, #7C6EFF, #4ECDC4)' : 'var(--bg-card)',
                          color: selectedWake === t ? 'white' : 'rgba(255,255,255,0.5)',
                          border: selectedWake === t ? 'none' : '1px solid rgba(255,255,255,0.08)',
                        }}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Chronotype */}
                <div className="mb-5">
                  <label className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2 block">Chronotype</label>
                  <div className="space-y-2">
                    {chronotypes.map(({ id, label, desc }) => (
                      <button
                        key={id}
                        onClick={() => setSelectedChronotype(id as 'early' | 'normal' | 'late')}
                        className="w-full flex items-center justify-between rounded-2xl p-3.5 tap-highlight-none transition-all"
                        style={{
                          background: selectedChronotype === id ? 'rgba(124,110,255,0.12)' : 'var(--bg-card)',
                          border: selectedChronotype === id ? '1px solid rgba(124,110,255,0.35)' : '1px solid rgba(255,255,255,0.06)',
                        }}
                      >
                        <div className="text-left">
                          <p className="text-sm font-semibold text-white">{label}</p>
                          <p className="text-xs text-white/40">{desc}</p>
                        </div>
                        {selectedChronotype === id && (
                          <div className="w-5 h-5 rounded-full gradient-energy flex items-center justify-center">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <Button variant="energy" size="lg" fullWidth onClick={next}>
                Configurer mon profil <ChevronRight size={18} className="inline ml-1" />
              </Button>
            </div>
          )}

          {/* Step 3: Ready */}
          {step === 3 && (
            <div className="flex-1 flex flex-col items-center justify-center px-6 pb-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
                className="w-24 h-24 rounded-full gradient-energy flex items-center justify-center mb-8 shadow-2xl"
                style={{ boxShadow: '0 0 60px rgba(124,110,255,0.5)' }}
              >
                <Check size={40} className="text-white" strokeWidth={3} />
              </motion.div>

              <h2 className="text-3xl font-bold text-white mb-3">
                {name ? `Prêt, ${name} !` : 'Tout est prêt !'}
              </h2>
              <p className="text-white/50 text-base mb-10 leading-relaxed">
                Ton tableau de bord énergétique est configuré. Les prédictions s'affineront au fil du temps.
              </p>

              <div className="w-full space-y-3 mb-10">
                {[
                  'Courbe d\'énergie 24h active',
                  'Modèle caféine initialisé',
                  'Profil circadien configuré',
                ].map((item, i) => (
                  <motion.div
                    key={item}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-center gap-3 rounded-2xl p-3"
                    style={{ background: 'var(--bg-card)' }}
                  >
                    <div className="w-5 h-5 rounded-full gradient-energy flex items-center justify-center flex-shrink-0">
                      <Check size={11} className="text-white" strokeWidth={3} />
                    </div>
                    <span className="text-sm text-white/70">{item}</span>
                  </motion.div>
                ))}
              </div>

              <Button variant="energy" size="lg" fullWidth onClick={next}>
                Voir mon énergie maintenant
              </Button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 pb-12 pt-4">
        {steps.map((_, i) => (
          <div
            key={i}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === step ? 20 : 6,
              height: 6,
              background: i === step ? '#7C6EFF' : 'rgba(255,255,255,0.15)',
            }}
          />
        ))}
      </div>
    </div>
  );
}
