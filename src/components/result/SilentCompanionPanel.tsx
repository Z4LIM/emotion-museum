import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef, useMemo } from 'react';

interface CompanionSignal {
  id: number;
  emoji: string;
}

const SIGNAL_EMOJIS = ['✨', '💖', '🫂', '🌿', '💫', '🤍'];

function useCompanionSignals() {
  const [activeSignals, setActiveSignals] = useState<CompanionSignal[]>([]);
  const idRef = useRef(0);

  useEffect(() => {
    const scheduleNext = () => {
      const delay = 4000 + Math.random() * 3000;
      return setInterval(() => {
        setActiveSignals((prev) => {
          if (prev.length >= 2) return prev;

          const id = ++idRef.current;
          const emoji = SIGNAL_EMOJIS[Math.floor(Math.random() * SIGNAL_EMOJIS.length)];

          setTimeout(() => {
            setActiveSignals((current) => current.filter((s) => s.id !== id));
          }, 3000);

          return [...prev, { id, emoji }];
        });
      }, delay);
    };

    const interval = scheduleNext();
    return () => clearInterval(interval);
  }, []);

  return activeSignals;
}

export function SilentCompanionPanel() {
  const activeSignals = useCompanionSignals();

  const panelStars = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: 1 + Math.random() * 2,
      delay: Math.random() * 5,
    }));
  }, []);

  return (
    <div className="silent-panel-upgraded relative flex flex-col items-center justify-center gap-6 px-8 py-16 text-center overflow-hidden rounded-[28px]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {panelStars.map(star => (
          <div
            key={star.id}
            className="silent-panel-star"
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {[0, 1, 2, 3].map(i => (
          <div
            key={i}
            className="silent-ripple"
            style={{ animationDelay: `${i * 1.2}s` }}
          />
        ))}
      </div>

      <motion.span
        className="text-6xl relative z-10 silent-center-emoji"
        animate={{
          scale: [1, 1.02, 1],
          opacity: [0.85, 1, 0.85],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        🫂
      </motion.span>

      <motion.p
        animate={{ opacity: [0.4, 0.9, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        className="text-lg text-soft-on-dark font-medium relative z-10"
      >
        我在听...
      </motion.p>

      <div className="relative h-16 w-full z-10">
        <AnimatePresence>
          {activeSignals.map((signal) => (
            <motion.span
              key={signal.id}
              className="companion-signal"
              style={{ left: `${20 + Math.random() * 60}%` }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: [0, 0.8, 0.6, 0], y: [20, 0, -30, -40] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3, ease: 'easeOut' }}
            >
              {signal.emoji}
            </motion.span>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
