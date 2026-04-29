import { motion } from 'framer-motion';
import { Home, Moon, Zap, Activity, User } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const tabs = [
  { id: 'home', icon: Home, label: 'Accueil' },
  { id: 'sleep', icon: Moon, label: 'Sommeil' },
  { id: 'caffeine', icon: Zap, label: 'Énergie' },
  { id: 'stress', icon: Activity, label: 'Stress' },
  { id: 'profile', icon: User, label: 'Profil' },
];

export function TabBar() {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <div className="absolute bottom-0 left-0 right-0 z-40">
      {/* Blur background */}
      <div className="absolute inset-0 glass-strong" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }} />

      <div className="relative flex items-center justify-around px-2 pt-2 pb-7">
        {tabs.map(({ id, icon: Icon, label }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="tap-highlight-none flex flex-col items-center gap-1 px-3 py-1.5 rounded-2xl relative"
            >
              {active && (
                <motion.div
                  layoutId="tab-bg"
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: 'rgba(124, 110, 255, 0.15)' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                />
              )}
              <Icon
                size={22}
                strokeWidth={active ? 2.2 : 1.8}
                className="relative transition-colors duration-200"
                style={{ color: active ? '#7C6EFF' : 'rgba(255,255,255,0.4)' }}
              />
              <span
                className="relative text-[10px] font-medium transition-colors duration-200"
                style={{ color: active ? '#7C6EFF' : 'rgba(255,255,255,0.4)' }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
