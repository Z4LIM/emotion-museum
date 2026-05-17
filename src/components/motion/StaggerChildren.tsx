import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { createStaggerContainerVariants, createStaggerItemVariants } from './presets';

interface StaggerChildrenProps {
  children: ReactNode;
  staggerDelay?: number;
  className?: string;
  preset?: 'home' | 'result' | 'secondary';
}

export function StaggerChildren({
  children,
  staggerDelay = 0.1,
  className = '',
  preset = 'secondary',
}: StaggerChildrenProps) {
  const containerVariants = createStaggerContainerVariants(preset);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      transition={staggerDelay ? { staggerChildren: staggerDelay } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export const itemVariants = createStaggerItemVariants('secondary');
export const homeItemVariants = createStaggerItemVariants('home');
export const resultItemVariants = createStaggerItemVariants('result');
