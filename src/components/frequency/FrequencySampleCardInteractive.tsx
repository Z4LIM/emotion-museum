import { useState } from 'react';
import { motion } from 'framer-motion';
import { FrequencySample, EMOTION_TAGS, EmotionTag } from '../../types';
import { useResonanceStore } from '../../stores/resonance-store';

interface FrequencySampleCardInteractiveProps {
  sample: FrequencySample;
  theme?: 'light' | 'dark';
}

export function FrequencySampleCardInteractive({ sample, theme = 'light' }: FrequencySampleCardInteractiveProps) {
  const { likeSample, unlikeSample, favoriteSample, unfavoriteSample, isSampleLiked, isSampleFavorited, getLikeCount } = useResonanceStore();
  const liked = isSampleLiked(sample.id);
  const favorited = isSampleFavorited(sample.id);
  const likeCount = getLikeCount(sample.id);
  const [likeAnimating, setLikeAnimating] = useState(false);

  const tagInfo = EMOTION_TAGS[sample.emotionTag as EmotionTag];

  const handleLike = () => {
    if (liked) {
      unlikeSample(sample.id);
    } else {
      likeSample(sample.id, sample.text, sample.emotionTag, likeCount);
      setLikeAnimating(true);
      setTimeout(() => setLikeAnimating(false), 600);
    }
  };

  const handleFavorite = () => {
    if (favorited) {
      unfavoriteSample(sample.id);
    } else {
      favoriteSample(sample.id, sample.text, sample.emotionTag, likeCount);
    }
  };

  return (
    <div className="archive-card p-4">
      <div className="flex items-center gap-2 mb-2">
        <span>{tagInfo?.emoji || '💭'}</span>
        <span className="text-sm font-medium">{tagInfo?.label || sample.emotionTag}</span>
      </div>
      <p className="text-sm leading-relaxed mb-2">"{sample.text}"</p>
      <p className="text-xs text-gray-500">—— {sample.personaLabel}</p>

      <div className={`sample-action-bar ${theme === 'dark' ? 'theme-dark' : ''}`}>
        <motion.button
          className={`sample-action-btn ${theme === 'dark' ? 'theme-dark' : ''} ${liked ? 'is-active' : ''}`}
          onClick={handleLike}
          whileTap={{ scale: 0.9 }}
          animate={likeAnimating ? { scale: [1, 1.3, 1] } : undefined}
          transition={{ duration: 0.3 }}
        >
          {liked ? '❤️' : '🤍'} {likeCount}人共鸣
        </motion.button>
        <motion.button
          className={`sample-action-btn ${theme === 'dark' ? 'theme-dark' : ''} ${favorited ? 'is-active' : ''}`}
          onClick={handleFavorite}
          whileTap={{ scale: 0.9 }}
        >
          {favorited ? '⭐' : '☆'} {favorited ? '已收藏' : '收藏'}
        </motion.button>
      </div>
    </div>
  );
}
