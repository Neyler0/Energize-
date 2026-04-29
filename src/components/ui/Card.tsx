import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  gradient?: 'energy' | 'sleep' | 'stress' | 'none';
  onClick?: () => void;
  delay?: number;
  padding?: string;
}

export function Card({ children, className = '', gradient = 'none', onClick, delay = 0, padding = 'p-4' }: CardProps) {
  const borders = {
    energy: 'rgba(124, 110, 255, 0.25)',
    sleep: 'rgba(245, 158, 11, 0.25)',
    stress: 'rgba(236, 72, 153, 0.25)',
    none: 'rgba(255, 255, 255, 0.07)',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      className={`rounded-3xl ${padding} ${onClick ? 'cursor-pointer active:scale-[0.98] transition-transform' : ''} ${className}`}
      style={{
        background: 'var(--bg-card)',
        border: `1px solid ${borders[gradient]}`,
      }}
    >
      {children}
    </motion.div>
  );
}
