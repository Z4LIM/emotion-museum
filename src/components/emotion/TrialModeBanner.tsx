import { FlaskConical, X } from 'lucide-react';
import { motion } from 'framer-motion';

interface TrialModeBannerProps {
  title?: string;
  description?: string;
  onClose?: () => void;
  onLearnMore?: () => void;
}

export function TrialModeBanner({
  title = '试运营提示',
  description = '当前版本重点验证语音补充、预览确认与情绪表达主流程。若录音或预览异常，可直接继续文字输入。',
  onClose,
  onLearnMore,
}: TrialModeBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, ease: 'easeOut' }}
      className="overflow-hidden rounded-[28px] border border-amber-200/70 bg-[linear-gradient(90deg,rgba(255,248,235,0.96)_0%,rgba(255,255,255,0.92)_100%)] shadow-[0_18px_44px_rgba(245,158,11,0.08)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4 md:px-6">
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-amber-700">{title}</p>
            <p className="mt-1 text-sm leading-7 text-amber-900/80">{description}</p>
            {onLearnMore && (
              <button
                type="button"
                onClick={onLearnMore}
                className="mt-2 text-sm font-medium text-amber-700 transition-colors hover:text-amber-800"
              >
                查看说明
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          aria-label="关闭试运营提示"
          onClick={onClose}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-amber-200/80 bg-white/70 text-amber-700 transition-colors hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}
