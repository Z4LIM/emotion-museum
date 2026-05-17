import type { EmotionTag } from '../../types';

export interface CompanionHint {
  emoji: string;
  text: string;
}

const COMPANION_HINTS: Record<EmotionTag, CompanionHint> = {
  'overthinking': {
    emoji: '💭',
    text: '反复思考的人，往往最认真。慢慢写，我陪着你',
  },
  'anxiety': {
    emoji: '🫶',
    text: '不安的时候，不用一个人扛。说出来会好一些',
  },
  'read-guess': {
    emoji: '💌',
    text: '等待的心情很难熬，但你的感受值得被重视',
  },
  'fake-calm': {
    emoji: '🌿',
    text: '不必总是那么坚强，这里允许你卸下防备',
  },
  'midnight-emo': {
    emoji: '🌙',
    text: '深夜的情绪特别真实，我在这里陪你',
  },
  'lonely': {
    emoji: '🫂',
    text: '孤独的时候，我在这里陪你。你不是一个人',
  },
  'self-doubt': {
    emoji: '🪞',
    text: '你比自己想的要好，慢慢来，不着急',
  },
  'burnout': {
    emoji: '🔋',
    text: '累了就歇一歇，允许自己暂时断电',
  },
  'nostalgia': {
    emoji: '📷',
    text: '回忆很美，此刻也值得被珍藏',
  },
  'suppressed': {
    emoji: '🤫',
    text: '没说出口的话，在这里可以慢慢说',
  },
};

export function getCompanionHint(tag: EmotionTag): CompanionHint {
  return COMPANION_HINTS[tag];
}
