import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { getFloatPreset } from './presets';

interface FloatAnimationProps {
  children?: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  preset?: 'gentle' | 'orbital' | 'spotlight';
}

export function FloatAnimation({ 
  children, 
  className = '', 
  duration = 6,
  delay = 0,
  preset = 'gentle',
}: FloatAnimationProps) {
  const config = getFloatPreset(preset);

  return (
    <motion.div
      animate={{
        y: [0, -config.y, 0],
        x: [0, config.x, 0],
        scale: [1, 1 + config.scale, 1],
        opacity: config.opacity,
      }}
      transition={{
        duration: duration || config.duration,
        repeat: Infinity,
        ease: 'easeInOut',
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
