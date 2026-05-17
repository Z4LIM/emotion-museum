import { motion } from 'framer-motion';

interface StarConnectionProps {
  path: string;
  isHighlighted: boolean;
  prefersReducedMotion?: boolean;
  delay?: number;
}

export function StarConnection({
  path,
  isHighlighted,
  prefersReducedMotion = false,
  delay = 0,
}: StarConnectionProps) {
  return (
    <g>
      <motion.path
        d={path}
        stroke="url(#galaxy-stream)"
        strokeWidth={isHighlighted ? 2 : 1.1}
        strokeLinecap="round"
        strokeDasharray={isHighlighted ? '2 10' : '3 12'}
        fill="none"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={
          prefersReducedMotion
            ? { pathLength: 1, opacity: isHighlighted ? 0.92 : 0.42 }
            : {
                pathLength: 1,
                opacity: isHighlighted ? [0.55, 0.92, 0.68] : [0.18, 0.4, 0.24],
                strokeDashoffset: isHighlighted ? [0, -18, -36] : [0, -8, -16],
              }
        }
        transition={{
          duration: prefersReducedMotion ? 0.35 : isHighlighted ? 3.2 : 4.8,
          delay,
          repeat: prefersReducedMotion ? 0 : Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.path
        d={path}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={isHighlighted ? 3.2 : 2.1}
        strokeLinecap="round"
        fill="none"
        initial={{ opacity: 0 }}
        animate={{
          opacity: isHighlighted ? 0.3 : 0.08,
        }}
        transition={{ duration: 0.45, delay }}
      />
      {isHighlighted && (
        <motion.path
          d={path}
          stroke="url(#galaxy-highlight)"
          strokeWidth={1.35}
          strokeLinecap="round"
          strokeDasharray="18 34"
          fill="none"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { pathLength: 1, opacity: 0.82 }
              : {
                  pathLength: 1,
                  opacity: [0.4, 0.92, 0.4],
                  strokeDashoffset: [24, 0, -24],
                }
          }
          transition={{
            duration: prefersReducedMotion ? 0.35 : 1.8,
            repeat: prefersReducedMotion ? 0 : Infinity,
            ease: 'easeInOut',
          }}
        />
      )}
    </g>
  );
}
