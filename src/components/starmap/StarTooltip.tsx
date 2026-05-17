import { motion, AnimatePresence } from 'framer-motion';
import type { StarMapNode } from '../../types';

interface StarTooltipProps {
  node: StarMapNode;
  position?: { x: number; y: number };
  variant?: 'floating' | 'docked';
}

export function StarTooltip({
  node,
  position,
  variant = 'floating',
}: StarTooltipProps) {
  const isDocked = variant === 'docked';

  return (
    <AnimatePresence>
      <motion.div
        key={node.id}
        initial={{ opacity: 0, y: 10, scale: 0.92, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: 10, scale: 0.92, filter: 'blur(8px)' }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className={
          isDocked
            ? 'star-tooltip-shell star-tooltip-docked absolute inset-x-3 bottom-3 z-20 sm:inset-x-4 sm:bottom-4'
            : 'star-tooltip-shell fixed z-50 max-w-[220px]'
        }
        style={
          isDocked || !position
            ? undefined
            : {
                left: position.x,
                top: position.y,
                transform: 'translate(-50%, -100%)',
              }
        }
      >
        {!isDocked && (
          <div className="absolute -bottom-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-b border-r border-primary-100 bg-[#faf6ff]" />
        )}
        <p className="text-center text-[11px] uppercase tracking-[0.22em] text-primary-500/65">
          {isDocked ? 'Focused Emotion' : 'Emotion Fragment'}
        </p>
        <p className="mt-2 text-center text-sm leading-6 text-gray-700">{node.text}</p>
      </motion.div>
    </AnimatePresence>
  );
}
