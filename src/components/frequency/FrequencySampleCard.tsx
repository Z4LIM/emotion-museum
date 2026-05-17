import { Card } from '../ui';
import { Clock, User } from 'lucide-react';
import type { FrequencySample } from '../../types';
import { EMOTION_TAGS } from '../../types';

interface FrequencySampleCardProps {
  sample: FrequencySample;
}

export function FrequencySampleCard({ sample }: FrequencySampleCardProps) {
  const tagInfo = EMOTION_TAGS[sample.emotionTag as keyof typeof EMOTION_TAGS];

  return (
    <Card variant="exhibit" className="archive-card h-full p-5" hover>
      <div className="archive-meta-strip mb-4">
        <span className="archive-number">SAMPLE</span>
        <span className="archive-subcopy text-[11px] uppercase tracking-[0.18em]">同频档案</span>
      </div>
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-2xl bg-white/65 shadow-lg shadow-primary-100/30">
          <span className="text-sm">{tagInfo?.emoji || '💭'}</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="mb-4 text-sm leading-7 text-gray-700">
            "{sample.text}"
          </p>
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{sample.personaLabel}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{sample.timeHint}</span>
            </div>
          </div>
        </div>
      </div>
      <div className="archive-footer">
        <span>匿名共鸣样本</span>
        <span>继续向下探索</span>
      </div>
    </Card>
  );
}
