import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
  variant?: 'default' | 'glass' | 'focus' | 'cosmic' | 'story' | 'exhibit';
  style?: React.CSSProperties;
}

export function Card({
  children,
  className = '',
  hover = false,
  onClick,
  variant = 'default',
  style,
}: CardProps) {
  const variantClassName = {
    default: 'card',
    glass: 'glass-card',
    focus: 'focus-glow-card light-sweep',
    cosmic: 'glass-panel text-soft-on-dark',
    story: 'story-panel text-soft-on-dark',
    exhibit: 'exhibit-card',
  }[variant];

  return (
    <motion.div
      whileHover={
        hover
          ? {
              y: -6,
              scale: 1.01,
              boxShadow:
                '0 26px 60px rgba(104, 81, 186, 0.16), 0 0 0 1px rgba(203,182,255,0.18)',
            }
          : undefined
      }
      onClick={onClick}
      className={`${variantClassName} p-6 ${hover ? 'cursor-pointer card-hover' : ''} ${className}`}
      style={style}
    >
      {children}
    </motion.div>
  );
}
