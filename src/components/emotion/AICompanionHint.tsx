import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useRef } from 'react';
import type { EmotionTag } from '../../types';
import { getCompanionHint } from '../../lib/rules/companionHints';

interface AICompanionHintProps {
  selectedTag: EmotionTag | null;
  draftLength: number;
}

export function AICompanionHint({ selectedTag, draftLength }: AICompanionHintProps) {
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!selectedTag) {
      setVisible(false);
      return;
    }

    setVisible(true);

    timerRef.current = setTimeout(() => {
      setVisible(false);
    }, 6000);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [selectedTag, draftLength]);

  if (!visible || !selectedTag) {
    return <AnimatePresence />;
  }

  const hint = getCompanionHint(selectedTag);

  return (
    <AnimatePresence>
      <motion.div
        key={selectedTag}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.4 }}
        className="companion-hint"
      >
        <span className="text-base flex-shrink-0">{hint.emoji}</span>
        <span>{hint.text}</span>
      </motion.div>
    </AnimatePresence>
  );
}
