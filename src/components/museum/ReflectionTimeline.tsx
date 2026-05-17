import { Clock3, MessageCircleMore } from 'lucide-react';
import { Card } from '../ui';

export interface ReflectionTimelineItem {
  id: string;
  content: string;
  createdAt: string;
}

interface ReflectionTimelineProps {
  reflections: ReflectionTimelineItem[];
  title?: string;
  description?: string;
  emptyTitle?: string;
  emptyDescription?: string;
}

function formatReflectionTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '时间待补充';
  }

  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function sortReflections(reflections: ReflectionTimelineItem[]) {
  return reflections
    .map((reflection, index) => ({ reflection, index }))
    .sort((left, right) => {
      const leftTime = new Date(left.reflection.createdAt).getTime();
      const rightTime = new Date(right.reflection.createdAt).getTime();

      if (Number.isNaN(leftTime) && Number.isNaN(rightTime)) {
        return left.index - right.index;
      }

      if (Number.isNaN(leftTime)) {
        return 1;
      }

      if (Number.isNaN(rightTime)) {
        return -1;
      }

      if (leftTime === rightTime) {
        return left.index - right.index;
      }

      return leftTime - rightTime;
    })
    .map(({ reflection }) => reflection);
}

export function ReflectionTimeline({
  reflections,
  title = '反思时间线',
  description = '沿着时间回看这件展品如何被你重新理解。每一条记录都保留当时的落点。',
  emptyTitle = '还没有新的反思记录',
  emptyDescription = '当你准备好补写后来发生的变化，它会从这里开始生长成一条纵向时间线。',
}: ReflectionTimelineProps) {
  const sortedReflections = sortReflections(reflections);

  return (
    <Card variant="glass" className="overflow-hidden p-0">
      <div className="border-b border-white/50 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-eyebrow">时间回看</span>
            <h3 className="mt-3 text-xl font-semibold text-gray-800 md:text-2xl">{title}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-gray-500">{description}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-gray-600">
            <Clock3 className="h-3.5 w-3.5 text-primary-500" />
            共 {sortedReflections.length} 条
          </div>
        </div>
      </div>

      <div className="px-6 py-5 md:px-7 md:py-6">
        {sortedReflections.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-white/70 bg-white/45 px-6 py-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-50 text-primary-500">
              <MessageCircleMore className="h-6 w-6" />
            </div>
            <h4 className="mt-4 text-lg font-semibold text-gray-700">{emptyTitle}</h4>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-7 text-gray-500">{emptyDescription}</p>
          </div>
        ) : (
          <div className="relative pl-4 md:pl-6">
            <div className="absolute bottom-2 left-[11px] top-2 w-px bg-gradient-to-b from-primary-200 via-primary-300/80 to-transparent md:left-[15px]" />
            <div className="space-y-5">
              {sortedReflections.map((reflection, index) => (
                <div key={reflection.id} className="relative pl-8 md:pl-10">
                  <span className="absolute left-0 top-5 flex h-6 w-6 items-center justify-center rounded-full border border-white/70 bg-white/90 text-[11px] font-semibold text-primary-600 shadow-[0_10px_22px_rgba(124,95,201,0.14)]">
                    {index + 1}
                  </span>
                  <div className="rounded-[26px] border border-white/65 bg-[linear-gradient(180deg,rgba(255,255,255,0.9)_0%,rgba(248,244,255,0.76)_100%)] px-5 py-4 shadow-[0_18px_38px_rgba(124,95,201,0.08)]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-1 text-xs font-medium text-gray-500">
                        <Clock3 className="h-3.5 w-3.5 text-primary-500" />
                        {formatReflectionTime(reflection.createdAt)}
                      </span>
                      <span className="text-xs font-medium tracking-[0.18em] text-primary-500">
                        记录 {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-gray-700 md:text-base">
                      {reflection.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
