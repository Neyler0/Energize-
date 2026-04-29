import React from 'react';
import { motion } from 'framer-motion';

interface Props {
  children: React.ReactNode;
}

export function IPhoneFrame({ children }: Props) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      {/* Glow behind phone */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-80 h-[680px] rounded-[50px] blur-3xl opacity-20"
          style={{ background: 'radial-gradient(ellipse, #7C6EFF 0%, #4ECDC4 50%, transparent 70%)' }} />
      </div>

      {/* Phone shell */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-[390px] h-[844px] rounded-[54px] overflow-hidden shadow-2xl"
        style={{
          boxShadow: '0 0 0 1.5px rgba(255,255,255,0.12), 0 40px 80px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(255,255,255,0.05)',
          background: 'var(--bg-primary)',
        }}
      >
        {/* Notch / Dynamic Island */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 w-[120px] h-[34px] rounded-full"
          style={{ background: '#000', boxShadow: '0 0 0 1px rgba(255,255,255,0.08)' }} />

        {/* Status bar */}
        <div className="absolute top-0 left-0 right-0 h-14 z-40 flex items-end justify-between px-8 pb-2">
          <span className="text-[15px] font-semibold text-white">{timeStr}</span>
          <div className="flex items-center gap-1.5">
            {/* Signal */}
            <div className="flex items-end gap-px h-3">
              {[2, 4, 6, 8].map((h, i) => (
                <div key={i} className={`w-1 rounded-sm ${i < 3 ? 'bg-white' : 'bg-white/40'}`} style={{ height: h }} />
              ))}
            </div>
            {/* WiFi */}
            <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
              <path d="M8 9.5a1.25 1.25 0 100 2.5 1.25 1.25 0 000-2.5z" fill="white"/>
              <path d="M4.5 6.8C5.5 5.8 6.7 5.2 8 5.2s2.5.6 3.5 1.6" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
              <path d="M1.5 3.8C3.3 2 5.5 1 8 1s4.7 1 6.5 2.8" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.7"/>
            </svg>
            {/* Battery */}
            <div className="flex items-center">
              <div className="w-6 h-3 rounded-sm border border-white/60 relative flex items-center px-0.5">
                <div className="w-4 h-2 rounded-xs bg-white/90 rounded-sm" />
              </div>
              <div className="w-0.5 h-1.5 bg-white/60 rounded-r-sm ml-px" />
            </div>
          </div>
        </div>

        {/* App content */}
        <div className="absolute inset-0 overflow-hidden">
          {children}
        </div>

        {/* Home indicator */}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-white/30 z-50" />
      </motion.div>
    </div>
  );
}
