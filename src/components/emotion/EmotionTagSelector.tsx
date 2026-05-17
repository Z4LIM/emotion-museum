import { motion } from 'framer-motion';
import { useEmotionStore } from '../../stores';
import { Tag } from '../ui';
import { EMOTION_TAGS, EmotionTag } from '../../types';

export function EmotionTagSelector() {
  const { selectedTag, setSelectedTag } = useEmotionStore();

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-600">
        选择一个标签（可选）
      </label>
      <div className="flex flex-wrap gap-2">
        {Object.entries(EMOTION_TAGS).map(([key]) => (
          <motion.div
            key={key}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Tag
              tag={key as EmotionTag}
              selected={selectedTag === key}
              onClick={() => setSelectedTag(selectedTag === key ? null : (key as EmotionTag))}
            />
          </motion.div>
        ))}
      </div>
      <p className="text-xs text-gray-400">
        不选择也没关系，我们会根据你的内容来识别情绪
      </p>
    </div>
  );
}
