import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IPhoneFrame } from './components/layout/IPhoneFrame';
import { TabBar } from './components/layout/TabBar';
import { useAppStore } from './store/useAppStore';
import { Onboarding } from './screens/Onboarding';
import { Home } from './screens/Home';
import { Sleep } from './screens/Sleep';
import { Caffeine } from './screens/Caffeine';
import { Stress } from './screens/Stress';
import { Insights } from './screens/Insights';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex flex-col items-center justify-center px-6 text-center">
          <p className="text-4xl mb-4">⚡</p>
          <p className="text-white font-bold mb-2">Quelque chose a planté</p>
          <button
            onClick={() => { localStorage.clear(); window.location.reload(); }}
            className="px-5 py-3 rounded-2xl text-sm font-semibold mt-4"
            style={{ background: 'rgba(124,110,255,0.2)', color: '#7C6EFF', border: '1px solid rgba(124,110,255,0.3)' }}
          >
            Réinitialiser et relancer
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppContent() {
  const { onboardingComplete, activeTab } = useAppStore();

  if (!onboardingComplete) {
    return <Onboarding />;
  }

  const screens: Record<string, React.ReactElement> = {
    home: <Home />,
    sleep: <Sleep />,
    caffeine: <Caffeine />,
    stress: <Stress />,
    insights: <Insights />,
  };

  return (
    <div className="relative h-full" style={{ background: 'var(--bg-primary)' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="h-full"
        >
          {screens[activeTab] ?? <Home />}
        </motion.div>
      </AnimatePresence>
      <TabBar />
    </div>
  );
}

export default function App() {
  return (
    <IPhoneFrame>
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    </IPhoneFrame>
  );
}
