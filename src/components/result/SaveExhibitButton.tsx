import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '../ui';
import { BookmarkPlus, BookmarkCheck } from 'lucide-react';
import type { EmotionExhibit, EmotionTag } from '../../types';
import { trialLogsStorage } from '../../lib/storage';
import { useMuseumStore, useUIStore } from '../../stores';
import { useEmotionStore } from '../../stores';

const SAVE_RITUAL_TEXTS: Record<EmotionTag, { before: string; after: string; toast: string }> = {
  'overthinking': {
    before: '安放这份思绪',
    after: '已被星空记住',
    toast: '这份反复思量，已被温柔安放',
  },
  'anxiety': {
    before: '安放这份不安',
    after: '已被星空承接',
    toast: '这份焦虑，已被安静安放',
  },
  'read-guess': {
    before: '安放这份猜测',
    after: '已被星空收藏',
    toast: '这份猜测，已被轻轻安放',
  },
  'fake-calm': {
    before: '安放这份疲惫',
    after: '已被星空读懂',
    toast: '这份故作平静，已被温柔安放',
  },
  'midnight-emo': {
    before: '安放这份深夜',
    after: '已被星空拥抱',
    toast: '这份深夜情绪，已被静静安放',
  },
  'lonely': {
    before: '安放这份孤独',
    after: '已被星空陪伴',
    toast: '这份孤独，已被温柔安放',
  },
  'self-doubt': {
    before: '安放这份怀疑',
    after: '已被星空接纳',
    toast: '这份自我怀疑，已被轻轻安放',
  },
  'burnout': {
    before: '安放这份疲惫',
    after: '已被星空看见',
    toast: '这份精神内耗，已被安静安放',
  },
  'nostalgia': {
    before: '安放这份怀念',
    after: '已被星空珍藏',
    toast: '这份怀旧，已被温柔安放',
  },
  'suppressed': {
    before: '安放这份隐忍',
    after: '已被星空理解',
    toast: '这份压抑，已被深深安放',
  },
};

export function SaveExhibitButton() {
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showRitual, setShowRitual] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { addExhibit } = useMuseumStore();
  const { addToast } = useUIStore();
  const { draft, selectedTag, result, inputMode } = useEmotionStore();
  const tag = (selectedTag || 'overthinking') as EmotionTag;
  const ritual = SAVE_RITUAL_TEXTS[tag];

  const handleSave = useCallback(() => {
    if (!result || !draft || isSaving) return;

    setIsSaving(true);
    setShowRitual(true);

    // 1.5秒仪式动画后保存
    setTimeout(() => {
      const exhibit: EmotionExhibit = {
        id: `exhibit-${Date.now()}`,
        content: draft,
        emotionTag: tag,
        aiResponse: result.aiResponse,
        aiResponseByMode: result.aiResponseByMode,
        resonancePrompt: result.resonancePrompt,
        starMapSummary: result.starMapNodes.slice(0, 3).map(n => n.text),
        frequencySamples: result.frequencySamples,
        reflections: [],
        status: 'active',
        createdAt: new Date().toISOString(),
        archivedAt: null,
        farewelledAt: null,
      };

      addExhibit(exhibit);
      trialLogsStorage.append({
        type: 'exhibit-saved',
        summary: '结果页展品已保存到本地博物馆',
        source: 'result',
        inputMode,
        relatedExhibitId: exhibit.id,
        contentPreview: draft,
        metadata: {
          emotionTag: exhibit.emotionTag,
          reflectionCount: exhibit.reflections.length,
        },
      });

      setIsSaved(true);
      setIsSaving(false);
      addToast(ritual.toast, 'success');
    }, 1500);
  }, [result, draft, isSaving, tag, addExhibit, addToast, inputMode, ritual.toast]);

  return (
    <div className="relative">
      <AnimatePresence>
        {showRitual && !isSaved && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-20"
          >
            <span className="text-sm text-white/70 whitespace-nowrap">{ritual.after}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        animate={isSaving ? { scale: [1, 0.98, 1] } : {}}
        transition={{ duration: 1.2, repeat: isSaving ? Infinity : 0, ease: 'easeInOut' }}
      >
        {isSaved ? (
          <Button variant="secondary" disabled className="gap-2">
            <BookmarkCheck className="w-4 h-4" />
            {ritual.after}
          </Button>
        ) : (
          <Button
            ref={buttonRef}
            onClick={handleSave}
            disabled={isSaving}
            className="gap-2 relative overflow-hidden"
          >
            {isSaving && (
              <motion.div
                className="absolute inset-0 bg-white/5"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.3, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
            <BookmarkPlus className="w-4 h-4 relative z-10" />
            <span className="relative z-10">{isSaving ? '安放中...' : ritual.before}</span>
          </Button>
        )}
      </motion.div>
    </div>
  );
}
