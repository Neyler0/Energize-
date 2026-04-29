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
import { Profile } from './screens/Profile';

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
    profile: <Profile />,
  };

  return (
    <div className="relative h-full" style={{ background: 'var(--bg-primary)' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -15 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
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
      <AppContent />
    </IPhoneFrame>
  );
}
