import { motion } from 'framer-motion';
import { Home, Moon, Coffee, Activity, BarChart2 } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';

const tabs = [
  { id: 'home', icon: Home, label: 'Accueil' },
  { id: 'sleep', icon: Moon, label: 'Sommeil' },
  { id: 'caffeine', icon: Coffee, label: 'Caféine' },
  { id: 'stress', icon: Activity, label: 'Stress' },
  { id: 'insights', icon: BarChart2, label: 'Insights' },
];

export function TabBar() {
  const { activeTab, setActiveTab } = useAppStore();

  return (
    <div className="absolute bottom-0 left-0 right-0 z-40">
      <div className="absolute inset-0 glass-strong" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }} />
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
                style={{ color: active ? '#7C6EFF' : 'rgba(255,255,255,0.35)' }}
              />
              <span
                className="relative text-[10px] font-medium transition-colors duration-200"
                style={{ color: active ? '#7C6EFF' : 'rgba(255,255,255,0.35)' }}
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
