import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, TrendingUp } from 'lucide-react';

interface ResonancePromptBannerProps {
  prompt: string;
}

export function ResonancePromptBanner({ prompt }: ResonancePromptBannerProps) {
  const [ripples, setRipples] = useState<number[]>([]);

  const particles = useMemo(() => {
    return Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: `${10 + Math.random() * 80}%`,
      delay: Math.random() * 5,
      duration: 4 + Math.random() * 4,
    }));
  }, []);

  const handleResonate = () => {
    const ids = [0, 1, 2].map(i => Date.now() + i);
    setRipples(ids);
    setTimeout(() => setRipples([]), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
      className="spark-trail resonance-banner relative overflow-hidden rounded-[28px] border border-white/20 p-6 text-white md:p-7"
      style={{
        background:
          'linear-gradient(135deg, rgba(110,84,221,0.95) 0%, rgba(145,104,255,0.88) 48%, rgba(255,169,220,0.78) 100%)',
        boxShadow: '0 24px 54px rgba(110, 84, 221, 0.24)',
      }}
      onClick={handleResonate}
    >
      <div className="absolute inset-0 opacity-70">
        <div className="absolute right-[-2rem] top-[-2rem] h-36 w-36 rounded-full bg-white/12 blur-2xl" />
        <div className="absolute bottom-[-3rem] left-[-2rem] h-28 w-28 rounded-full bg-white/12 blur-2xl" />
        <div className="absolute inset-y-0 left-0 w-full bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.22),transparent_40%)]" />
      </div>

      <AnimatePresence>
        {ripples.map((id, i) => (
          <motion.div
            key={id}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20 pointer-events-none"
            initial={{ width: 0, height: 0, opacity: 0.6 }}
            animate={{ width: 600, height: 600, opacity: 0 }}
            transition={{ duration: 2, delay: i * 0.3, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {particles.map(p => (
          <div
            key={p.id}
            className="resonance-particle"
            style={{
              left: p.left,
              animationDelay: `${p.delay}s`,
              animationDuration: `${p.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="relative flex items-start gap-4 z-10">
        <div className="breathe-surface flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-white/18">
          <TrendingUp className="h-6 w-6" />
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span className="text-sm font-medium uppercase tracking-[0.22em] opacity-90">Data Resonance</span>
          </div>
          <p className="text-lg leading-8 text-white/95">
            {prompt}
          </p>
        </div>
      </div>

      <motion.div
        className="absolute bottom-3 right-4 flex items-center gap-1.5 text-[10px] text-white/40 z-10"
        animate={ripples.length > 0 ? { opacity: [0.4, 0.8, 0.4] } : { opacity: 0.4 }}
        transition={{ duration: 1.5, repeat: ripples.length > 0 ? Infinity : 0 }}
      >
        <span className="h-1 w-1 rounded-full bg-white/60" />
        点击触发共振
      </motion.div>
    </motion.div>
  );
}
