import { motion } from 'framer-motion';
import { EmotionExhibit, EmotionTag } from '../../types';
import { LayoutNode } from './useConstellationLayout';

const EMOJI_MAP: Record<EmotionTag, string> = {
  'overthinking': '💭',
  'anxiety': '😰',
  'read-guess': '📱',
  'fake-calm': '🎭',
  'midnight-emo': '🌙',
  'lonely': '🫂',
  'self-doubt': '🪞',
  'burnout': '🔋',
  'nostalgia': '📷',
  'suppressed': '🤫',
};

interface Props {
  node: LayoutNode;
  exhibit: EmotionExhibit;
  screenX: number;
  screenY: number;
}

export function ConstellationPreview({ node, exhibit, screenX, screenY }: Props) {
  const emoji = EMOJI_MAP[node.emotionTag];
  const preview = exhibit.content.slice(0, 40) + (exhibit.content.length > 40 ? '...' : '');
  const date = new Date(exhibit.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });

  return (
    <motion.div
      className="fixed z-50 pointer-events-none"
      initial={{ opacity: 0, scale: 0.8, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 5 }}
      transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{ left: screenX + 20, top: screenY - 40 }}
    >
      <div className="glass-card-light rounded-2xl px-4 py-3 max-w-[200px]">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-xl">{emoji}</span>
          <span className="text-xs text-gray-500">{date}</span>
        </div>
        <p className="text-xs text-gray-700 leading-relaxed">{preview}</p>
      </div>
    </motion.div>
  );
}
