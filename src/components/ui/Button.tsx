import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'energy' | 'sleep' | 'stress';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
  disabled?: boolean;
}

const variants = {
  primary: 'bg-white/10 text-white border border-white/15',
  secondary: 'bg-white/5 text-white/70 border border-white/08',
  ghost: 'bg-transparent text-white/60',
  energy: 'text-white border border-transparent',
  sleep: 'text-white border border-transparent',
  stress: 'text-white border border-transparent',
};

const gradients = {
  energy: 'linear-gradient(135deg, #7C6EFF, #4ECDC4)',
  sleep: 'linear-gradient(135deg, #F59E0B, #EF4444)',
  stress: 'linear-gradient(135deg, #EC4899, #8B5CF6)',
  primary: 'none',
  secondary: 'none',
  ghost: 'none',
};

const sizes = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-5 py-3 text-[15px] rounded-2xl',
  lg: 'px-6 py-4 text-[16px] rounded-2xl',
};

export function Button({ children, onClick, variant = 'primary', size = 'md', fullWidth, className = '', disabled }: Props) {
  return (
    <motion.button
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      disabled={disabled}
      className={`
        tap-highlight-none font-semibold transition-opacity
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-40' : ''}
        ${className}
      `}
      style={{ background: gradients[variant] }}
    >
      {children}
    </motion.button>
  );
}
