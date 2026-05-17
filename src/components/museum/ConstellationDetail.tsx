import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { EmotionExhibit, EmotionTag } from '../../types';
import { LayoutNode } from './useConstellationLayout';
import { useMuseumStore } from '../../stores/museum-store';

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
  onClose: () => void;
}

export function ConstellationDetail({ node, exhibit, onClose }: Props) {
  const emoji = EMOJI_MAP[node.emotionTag];
  const date = new Date(exhibit.createdAt).toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
  const updateStatus = useMuseumStore(s => s.updateExhibitStatus);
  const reflectionCount = exhibit.reflections?.length ?? 0;
  const latestReflection = reflectionCount > 0 ? exhibit.reflections[reflectionCount - 1] : null;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      <motion.div
        className="relative glass-panel-light rounded-[32px] max-w-lg w-full mx-4 p-8 max-h-[80vh] overflow-y-auto"
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 10 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        onClick={e => e.stopPropagation()}
      >
        <div className="text-center mb-6">
          <p className="text-5xl mb-2">{emoji}</p>
          <p className="text-sm text-gray-500">{date}</p>
        </div>

        <div className="text-base leading-8 text-gray-800 mb-8 whitespace-pre-wrap">
          {exhibit.content}
        </div>

        {exhibit.aiResponse && (
          <div className="border-t border-gray-200/50 pt-6">
            <p className="text-xs text-gray-400 mb-3">共鸣回应</p>
            <p className="text-sm leading-7 text-gray-600 italic">{exhibit.aiResponse}</p>
          </div>
        )}

        {reflectionCount > 0 && latestReflection && (
          <div className="border-t border-gray-200/50 pt-6 mt-6">
            <p className="text-xs text-gray-400 mb-3">反思记录 ({reflectionCount})</p>
            <p className="text-sm text-gray-600 leading-relaxed">{latestReflection.content.slice(0, 80)}...</p>
          </div>
        )}

        <div className="border-t border-gray-200/50 pt-6 mt-6 flex flex-wrap gap-3 justify-center">
          {exhibit.status === 'active' && (
            <button
              onClick={() => { updateStatus(exhibit.id, 'archived'); onClose(); }}
              className="px-4 py-2 rounded-full text-sm bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              归档
            </button>
          )}
          {exhibit.status === 'active' && (
            <button
              onClick={() => { updateStatus(exhibit.id, 'farewelled'); onClose(); }}
              className="px-4 py-2 rounded-full text-sm bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
            >
              道别
            </button>
          )}
          <Link
            to={`/museum/${exhibit.id}`}
            onClick={onClose}
            className="px-4 py-2 rounded-full text-sm bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            完整档案 →
          </Link>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 rounded-full text-sm text-gray-400 hover:text-gray-700 transition-colors"
        >
          返回星座
        </button>
      </motion.div>
    </motion.div>
  );
}
