import type { EmotionTag } from '../../types';
import { classifyEmotion } from './classifyEmotion';

const openingByTag: Record<EmotionTag, string> = {
  overthinking: '我好像被很多念头同时拉扯着，想把这份复杂先慢慢说清楚。',
  anxiety: '我能感觉到心里那股不安还在，它让整个人一直悬着。',
  'read-guess': '我会因为对方的反馈反复揣测，心也跟着一点点绷紧。',
  'fake-calm': '表面上我还在努力维持平静，但心里其实已经有些疲惫。',
  'midnight-emo': '到了这样安静的时刻，情绪反而更容易一点点浮上来。',
  lonely: '一个人的时候，那种空落落的感觉会悄悄爬上心头。',
  'self-doubt': '有时候我会忍不住怀疑自己，觉得好像什么都做不好。',
  burnout: '感觉整个人都在被消耗，却找不到一个可以停下来的出口。',
  nostalgia: '忽然想起了一些从前的事，心里有种说不出的温柔和失落。',
  suppressed: '有些话一直压在心里，想说的太多，能说出口的太少。',
};

const closingByTag: Record<EmotionTag, string> = {
  overthinking: '我想先允许自己不用立刻想明白所有答案，只把真实感受放在这里。',
  anxiety: '如果现在还做不到马上放松，至少我已经开始认真看见这份不安。',
  'read-guess': '也许我最需要的，不是立刻得到解释，而是先稳住自己的心。',
  'fake-calm': '我不一定要继续强撑，也可以承认自己其实已经有点累了。',
  'midnight-emo': '先把它好好说出来，也许就已经是在替自己留出一点呼吸空间。',
  lonely: '也许孤独不是终点，而是让我学会和自己相处的一段路。',
  'self-doubt': '我不需要完美才值得被认可，真实的我就已经足够了。',
  burnout: '允许自己停下来，不是放弃，而是为了走更远的路。',
  nostalgia: '带着这些温暖的回忆继续往前走，也许就是对过去最好的珍惜。',
  suppressed: '慢慢学会把心里的话说出来，哪怕只是一句，也是勇敢的开始。',
};

function trimTrailingPunctuation(text: string) {
  return text.replace(/[。！？!?，,；;、\s]+$/g, '');
}

function splitIntoSegments(content: string) {
  return content
    .split(/[\n。！？!?]+/)
    .map((segment) => trimTrailingPunctuation(segment.trim()))
    .filter(Boolean);
}

export function generateRewritePreview(content: string, manualTag?: EmotionTag) {
  const normalizedContent = content.replace(/\s+\n/g, '\n').trim();

  if (!normalizedContent) {
    return '';
  }

  const tag = classifyEmotion(normalizedContent, manualTag);
  const segments = splitIntoSegments(normalizedContent);
  const [leadSegment, ...restSegments] = segments;
  const detailLine = restSegments.join('，');

  const paragraphs = [
    openingByTag[tag],
    leadSegment
      ? `如果更贴近我现在的说法，大概是：${leadSegment}${detailLine ? `，${detailLine}` : ''}。`
      : `如果更贴近我现在的说法，大概是：${trimTrailingPunctuation(normalizedContent)}。`,
    closingByTag[tag],
  ];

  return paragraphs.join('\n\n');
}
