import { motion } from 'framer-motion';
import type { EmotionInputMode, EmotionTag } from '../../types';
import { useEmotionBubble } from './useEmotionBubble';

interface EmotionBubbleProps {
  draft: string;
  selectedTag: EmotionTag | null;
  inputMode: EmotionInputMode;
}

const phaseAnimations: Record<string, { animate: { scale?: number[]; opacity: number[] }; transition: { duration: number; repeat: number; ease: string } }> = {
  listening: {
    animate: {
      scale: [1, 1.04, 1],
      opacity: [0.85, 1, 0.85],
    },
    transition: {
      duration: 2.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  feeling: {
    animate: {
      scale: [1, 1.08, 1],
      opacity: [0.7, 1, 0.7],
    },
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  thinking: {
    animate: {
      opacity: [0.6, 1, 0.6],
    },
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

export function EmotionBubble({ draft, selectedTag, inputMode }: EmotionBubbleProps) {
  const bubbleState = useEmotionBubble(draft, selectedTag, inputMode);

  if (!bubbleState.visible) {
    return null;
  }

  const animation = phaseAnimations[bubbleState.phase];

  return (
    <motion.span
      className="emotion-bubble"
      animate={animation?.animate}
      transition={animation?.transition}
    >
      <span>{bubbleState.emoji}</span>
      <span>{bubbleState.text}</span>
    </motion.span>
  );
}
