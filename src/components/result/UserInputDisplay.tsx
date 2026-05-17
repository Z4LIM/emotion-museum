import { motion } from 'framer-motion';
import { Card } from '../ui';
import { Tag } from '../ui/Tag';
import { EMOTION_TAGS, type EmotionTag } from '../../types';

const INPUT_THEMES: Record<EmotionTag, {
  gradient: string;
  glowColor: string;
  borderColor: string;
  quoteText: string;
  textColor: string;
}> = {
  'overthinking': {
    gradient: 'linear-gradient(135deg, rgba(167,139,250,0.06) 0%, rgba(139,92,246,0.03) 100%)',
    glowColor: 'rgba(167,139,250,0.12)',
    borderColor: 'rgba(167,139,250,0.15)',
    quoteText: '这些念头，值得被温柔接住',
    textColor: '#c4b5fd',
  },
  'anxiety': {
    gradient: 'linear-gradient(135deg, rgba(251,146,60,0.06) 0%, rgba(249,115,22,0.03) 100%)',
    glowColor: 'rgba(251,146,60,0.12)',
    borderColor: 'rgba(251,146,60,0.15)',
    quoteText: '这份不安，有人愿意陪伴',
    textColor: '#fdba74',
  },
  'read-guess': {
    gradient: 'linear-gradient(135deg, rgba(244,114,182,0.06) 0%, rgba(236,72,153,0.03) 100%)',
    glowColor: 'rgba(244,114,182,0.12)',
    borderColor: 'rgba(244,114,182,0.15)',
    quoteText: '这份猜测，被轻轻地看见了',
    textColor: '#f9a8d4',
  },
  'fake-calm': {
    gradient: 'linear-gradient(135deg, rgba(96,165,250,0.06) 0%, rgba(59,130,246,0.03) 100%)',
    glowColor: 'rgba(96,165,250,0.12)',
    borderColor: 'rgba(96,165,250,0.15)',
    quoteText: '这份平静，有人读懂了背后的疲惫',
    textColor: '#93c5fd',
  },
  'midnight-emo': {
    gradient: 'linear-gradient(135deg, rgba(129,140,248,0.06) 0%, rgba(99,102,241,0.03) 100%)',
    glowColor: 'rgba(129,140,248,0.12)',
    borderColor: 'rgba(129,140,248,0.15)',
    quoteText: '这份深夜的情绪，被静静地拥抱着',
    textColor: '#a5b4fc',
  },
  'lonely': {
    gradient: 'linear-gradient(135deg, rgba(129,140,248,0.06) 0%, rgba(99,102,241,0.03) 100%)',
    glowColor: 'rgba(129,140,248,0.12)',
    borderColor: 'rgba(129,140,248,0.15)',
    quoteText: '这份孤独，有人愿意陪伴',
    textColor: '#a5b4fc',
  },
  'self-doubt': {
    gradient: 'linear-gradient(135deg, rgba(167,139,250,0.06) 0%, rgba(139,92,246,0.03) 100%)',
    glowColor: 'rgba(167,139,250,0.12)',
    borderColor: 'rgba(167,139,250,0.15)',
    quoteText: '这份怀疑，被温柔地接纳了',
    textColor: '#c4b5fd',
  },
  'burnout': {
    gradient: 'linear-gradient(135deg, rgba(251,146,60,0.06) 0%, rgba(249,115,22,0.03) 100%)',
    glowColor: 'rgba(251,146,60,0.12)',
    borderColor: 'rgba(251,146,60,0.15)',
    quoteText: '这份疲惫，有人愿意看见',
    textColor: '#fdba74',
  },
  'nostalgia': {
    gradient: 'linear-gradient(135deg, rgba(252,211,77,0.06) 0%, rgba(245,158,11,0.03) 100%)',
    glowColor: 'rgba(252,211,77,0.12)',
    borderColor: 'rgba(252,211,77,0.15)',
    quoteText: '这份怀念，被温柔地珍藏了',
    textColor: '#fde68a',
  },
  'suppressed': {
    gradient: 'linear-gradient(135deg, rgba(107,114,128,0.06) 0%, rgba(75,85,99,0.03) 100%)',
    glowColor: 'rgba(107,114,128,0.12)',
    borderColor: 'rgba(107,114,128,0.15)',
    quoteText: '这份隐忍，被深深地理解了',
    textColor: '#d1d5db',
  },
};

interface UserInputDisplayProps {
  content: string;
  emotionTag: string;
}

export function UserInputDisplay({ content, emotionTag }: UserInputDisplayProps) {
  const tag = (emotionTag || 'overthinking') as EmotionTag;
  const tagInfo = EMOTION_TAGS[tag];
  const theme = INPUT_THEMES[tag];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <Card
        variant="glass"
        className="p-6 md:p-7 relative overflow-hidden"
        style={{
          background: theme.gradient,
          borderColor: theme.borderColor,
          boxShadow: `0 4px 24px ${theme.glowColor}`,
        }}
      >
        <div className="flex items-start gap-4 relative z-10">
          <motion.div
            className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl"
            style={{ background: `${theme.glowColor}`, boxShadow: `0 0 16px ${theme.glowColor}` }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="text-xl">{tagInfo?.emoji || '💭'}</span>
          </motion.div>
          <div className="flex-1 min-w-0">
            <div className="mb-2 flex items-center gap-2">
              <Tag tag={emotionTag} size="sm" />
              <span className="text-xs uppercase tracking-[0.18em] text-white/40">Just Now</span>
            </div>
            <p className="text-sm italic mb-3" style={{ color: theme.textColor, opacity: 0.7 }}>{theme.quoteText}</p>
            <p className="text-base leading-8 text-soft-on-dark whitespace-pre-wrap">
              {content}
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
