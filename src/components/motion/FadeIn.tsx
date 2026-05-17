import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { createFadeVariants } from './presets';

interface FadeInProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  preset?: 'home' | 'result' | 'secondary';
}

export function FadeIn({
  children,
  delay = 0,
  duration,
  className = '',
  preset = 'secondary',
}: FadeInProps) {
  const variants = createFadeVariants(preset, delay);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={variants}
      transition={duration ? { duration } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}
