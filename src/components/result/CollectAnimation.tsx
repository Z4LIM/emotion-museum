import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface Props {
  isActive: boolean;
  onComplete: () => void;
  startRect: DOMRect | null;
}

export function CollectAnimation({ isActive, onComplete, startRect }: Props) {
  const [phase, setPhase] = useState<'idle' | 'flying' | 'arrived' | 'done'>('idle');

  useEffect(() => {
    if (!isActive || !startRect) return;
    setPhase('flying');

    const t1 = setTimeout(() => setPhase('arrived'), 1800);
    const t2 = setTimeout(() => { setPhase('done'); onComplete(); }, 3200);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isActive, startRect, onComplete]);

  if (phase === 'idle' || phase === 'done' || !startRect) return null;

  return (
    <AnimatePresence>
      {phase === 'flying' && (
        <motion.div
          className="fixed z-[100] pointer-events-none"
          style={{
            left: startRect.left + startRect.width / 2,
            top: startRect.top + startRect.height / 2,
          }}
          animate={{
            x: 0,
            y: -window.innerHeight * 0.6,
            scale: [1, 1.5, 0.6, 0.3],
            opacity: [1, 1, 0.8, 0],
          }}
          transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="w-6 h-6 rounded-full"
            style={{
              background: 'radial-gradient(circle, var(--mood-accent), hsla(var(--mood-hue), 60%, 65%, 0.5))',
              boxShadow: `0 0 20px hsla(var(--mood-hue), 60%, 65%, 0.5), 0 0 40px hsla(var(--mood-hue), 50%, 65%, 0.25)`,
            }}
          />
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: `hsla(var(--mood-hue), 60%, 65%, 0.4)`,
                left: '50%',
                top: '50%',
              }}
              animate={{
                x: Math.sin(i * 2.1) * 20,
                y: Math.cos(i * 1.7) * 15 + 10,
                scale: [1, 0],
                opacity: [0.6, 0],
              }}
              transition={{ duration: 0.6, delay: i * 0.05, ease: 'ease-out' }}
            />
          ))}
        </motion.div>
      )}

      {phase === 'arrived' && (
        <motion.div
          className="fixed z-[100] pointer-events-none"
          style={{ top: '15%', left: '50%', transform: 'translateX(-50%)' }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4 }}
        >
          <span className="text-sm text-white/80 bg-black/20 px-4 py-2 rounded-full backdrop-blur-sm">
            已安放 ✨
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
