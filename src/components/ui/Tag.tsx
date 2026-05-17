import { EMOTION_TAGS, EmotionTag } from '../../types';

interface TagProps {
  tag: EmotionTag | string;
  size?: 'sm' | 'md';
  selected?: boolean;
  onClick?: () => void;
}

export function Tag({ tag, size = 'md', selected = false, onClick }: TagProps) {
  const tagInfo = EMOTION_TAGS[tag as EmotionTag];
  const label = tagInfo?.label || tag;
  const emoji = tagInfo?.emoji || '💭';

  return (
    <button
      onClick={onClick}
      className={`
        tag-chip transition-all duration-500
        ${size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-4 py-2 text-sm'}
        ${
          selected
            ? 'bg-primary-500 text-white shadow-md shadow-primary-500/25 border-primary-300'
            : 'text-gray-700 hover:border-primary-300 hover:bg-primary-50/70'
        }
        ${onClick ? 'cursor-pointer' : ''}
      `}
    >
      <span>{emoji}</span>
      <span className="font-medium">{label}</span>
    </button>
  );
}
