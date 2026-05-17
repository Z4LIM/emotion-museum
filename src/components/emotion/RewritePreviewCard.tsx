import { AlertCircle, ArrowLeftRight, RefreshCcw, Sparkles, Wand2 } from 'lucide-react';
import { Button, Card } from '../ui';

interface RewritePreviewCardProps {
  originalText: string;
  previewText?: string | null;
  isLoading?: boolean;
  errorMessage?: string | null;
  onGeneratePreview?: () => void;
  onRegeneratePreview?: () => void;
  onAdoptPreview?: () => void;
  onBackToEdit?: () => void;
  onSkipPreview?: () => void;
}

export function RewritePreviewCard({
  originalText,
  previewText = null,
  isLoading = false,
  errorMessage = null,
  onGeneratePreview,
  onRegeneratePreview,
  onAdoptPreview,
  onBackToEdit,
  onSkipPreview,
}: RewritePreviewCardProps) {
  const hasOriginalText = originalText.trim().length > 0;
  const hasPreviewText = Boolean(previewText?.trim());
  const hasError = Boolean(errorMessage?.trim());

  return (
    <Card
      variant="glass"
      className="rounded-[32px] border border-white/55 bg-[linear-gradient(180deg,rgba(255,255,255,0.84)_0%,rgba(248,244,255,0.72)_100%)] p-5 md:p-6"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/55 bg-white/60 px-3 py-1 text-xs font-medium text-primary-700 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              内嵌预览卡
            </span>
            <div>
              <h3 className="text-xl font-semibold text-gray-800">先看看更柔和的表达版本</h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-gray-600">
                预览稿不会直接覆盖你的原文。你可以对照查看，决定采用预览稿、继续编辑原文，或重新生成一次。
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant={hasPreviewText ? 'secondary' : 'primary'}
            isLoading={isLoading}
            disabled={!hasOriginalText}
            onClick={hasPreviewText ? onRegeneratePreview : onGeneratePreview}
            className="min-w-[148px]"
          >
            <span className="flex items-center gap-2">
              {hasPreviewText ? <RefreshCcw className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}
              {hasPreviewText ? '重新生成' : '生成预览'}
            </span>
          </Button>
        </div>

        {hasError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[24px] border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm text-amber-800">
            <span className="inline-flex items-center gap-2 leading-6">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {errorMessage}
            </span>
            {onSkipPreview && (
              <Button type="button" variant="ghost" onClick={onSkipPreview} className="border border-amber-200 bg-white/70 text-amber-900">
                直接提交结果页
              </Button>
            )}
          </div>
        )}

        <div className="grid gap-4 xl:grid-cols-2">
          <section className="rounded-[28px] border border-white/55 bg-white/55 p-4 backdrop-blur-md">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-gray-700">
              <ArrowLeftRight className="h-4 w-4 text-primary-500" />
              原文草稿
            </div>
            <div className="min-h-[172px] rounded-[22px] bg-white/70 p-4 text-sm leading-7 text-gray-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]">
              {hasOriginalText ? (
                <p className="whitespace-pre-wrap">{originalText}</p>
              ) : (
                <p className="text-gray-400">
                  先写下你的情绪，或者从语音开始，之后就能在这里对照预览稿。
                </p>
              )}
            </div>
          </section>

          <section className="rounded-[28px] border border-primary-100/70 bg-[linear-gradient(180deg,rgba(250,245,255,0.88)_0%,rgba(255,255,255,0.82)_100%)] p-4 backdrop-blur-md">
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-primary-700">
              <Sparkles className="h-4 w-4" />
              预览稿
            </div>
            <div className="min-h-[172px] rounded-[22px] bg-white/78 p-4 text-sm leading-7 text-gray-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.82)]">
              {isLoading ? (
                <p className="text-primary-500">正在为你整理成更清晰、但仍贴近原意的表达...</p>
              ) : hasPreviewText ? (
                <p className="whitespace-pre-wrap">{previewText}</p>
              ) : (
                <p className="text-gray-400">
                  生成预览后，这里会显示更清晰的表达版本，同时保留你的原文不被覆盖。
                </p>
              )}
            </div>
          </section>
        </div>

        {hasPreviewText && (
          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="ghost" onClick={onBackToEdit}>
              返回编辑
            </Button>
            <Button type="button" onClick={onAdoptPreview}>
              采用预览稿
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
