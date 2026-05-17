import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useMemo } from 'react';
import { MilestoneRecord } from '../../types';
import { MILESTONES } from '../../lib/rules/milestones';

interface MilestoneDialogProps {
  milestone: MilestoneRecord | null;
  onClose: () => void;
}

export function MilestoneDialog({ milestone, onClose }: MilestoneDialogProps) {
  const isVisible = milestone !== null;

  useEffect(() => {
    if (!isVisible) return;
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [isVisible, onClose]);

  useEffect(() => {
    if (!isVisible) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isVisible, onClose]);

  const particles = useMemo(() => {
    if (!milestone) return [];
    return Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      color: ['#9168ff', '#ffa9dc', '#8fdcff', '#d5c6ff', '#ffdff2'][i % 5],
      burstX: `${(Math.random() - 0.5) * 200}px`,
      burstY: `${(Math.random() - 0.5) * 200}px`,
      delay: Math.random() * 0.3,
    }));
  }, [milestone]);

  return (
    <AnimatePresence>
      {milestone && (
        <div className="milestone-dialog">
          <motion.div
            className="milestone-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="milestone-dialog-content"
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            {particles.map(p => (
              <div
                key={p.id}
                className="milestone-particle"
                style={{
                  background: p.color,
                  top: '50%',
                  left: '50%',
                  '--burst-x': p.burstX,
                  '--burst-y': p.burstY,
                  animationDelay: `${p.delay}s`,
                } as React.CSSProperties}
              />
            ))}

            <span className="text-5xl">{milestone.emoji}</span>
            <h3 className="text-xl font-semibold text-soft-on-dark">
              恭喜解锁「{milestone.name}」成就
            </h3>
            <p className="text-sm text-muted-on-dark">
              {MILESTONES.find(m => m.id === milestone.id)?.description}
            </p>
            <p className="text-sm text-muted-on-dark">
              你正在认真地照顾自己
            </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
