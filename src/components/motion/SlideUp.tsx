import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { createSlideUpVariants } from './presets';

interface SlideUpProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  preset?: 'home' | 'result' | 'secondary';
  distance?: number;
}

export function SlideUp({
  children,
  delay = 0,
  duration,
  className = '',
  preset = 'secondary',
  distance,
}: SlideUpProps) {
  const variants = createSlideUpVariants(preset, delay, distance);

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
