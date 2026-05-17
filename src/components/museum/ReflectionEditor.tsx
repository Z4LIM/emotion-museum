import { Lock, PenLine, Sparkles } from 'lucide-react';
import { Button, Card } from '../ui';

interface ReflectionEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onClear?: () => void;
  disabled?: boolean;
  isSubmitting?: boolean;
  maxLength?: number;
  existingCount?: number;
  placeholder?: string;
  readOnlyReason?: string;
  helperText?: string;
}

export function ReflectionEditor({
  value,
  onChange,
  onSubmit,
  onClear,
  disabled = false,
  isSubmitting = false,
  maxLength = 280,
  existingCount = 0,
  placeholder = '补写这一刻之后的变化、你重新理解它的方式，或想留给未来自己的话。',
  readOnlyReason = '完成道别后，展品会保留展示，但不会再接收新的反思。',
  helperText = '把后来发生的感受留在这里，它会作为时间线中的一条新记录被保存。',
}: ReflectionEditorProps) {
  const trimmedValue = value.trim();
  const hasContent = trimmedValue.length > 0;
  const isNearLimit = value.length >= maxLength * 0.85;
  const canSubmit = hasContent && !disabled && !isSubmitting;

  return (
    <Card variant="glass" className="overflow-hidden p-0">
      <div className="border-b border-white/50 px-6 py-5 md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="section-eyebrow">反思记录</span>
            <h3 className="mt-3 text-xl font-semibold text-gray-800 md:text-2xl">在原始情绪之后，再为自己补一段旁白</h3>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-gray-500">{disabled ? readOnlyReason : helperText}</p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-gray-600">
            <Sparkles className="h-3.5 w-3.5 text-primary-500" />
            已记录 {existingCount} 条
          </div>
        </div>
      </div>

      <div className="space-y-4 px-6 py-5 md:px-7 md:py-6">
        {disabled && (
          <div className="flex items-start gap-3 rounded-[24px] border border-primary-100/70 bg-primary-50/70 px-4 py-3 text-sm leading-6 text-primary-700">
            <Lock className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{readOnlyReason}</p>
          </div>
        )}

        <div className="relative">
          <textarea
            value={value}
            onChange={(event) => {
              const nextValue = event.target.value;
              if (nextValue.length <= maxLength) {
                onChange(nextValue);
              }
            }}
            disabled={disabled}
            placeholder={placeholder}
            className="input-base min-h-[180px] resize-none border-white/65 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(249,245,255,0.88)_100%)] pr-16 text-base leading-7 text-gray-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.82),0_14px_34px_rgba(145,104,255,0.08)] disabled:cursor-not-allowed disabled:bg-slate-50/80 disabled:text-gray-400"
          />
          <div className="pointer-events-none absolute bottom-4 right-4">
            <span className={`text-xs font-medium ${isNearLimit ? 'text-primary-600' : 'text-gray-400'}`}>
              {value.length}/{maxLength}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <PenLine className="h-4 w-4 text-primary-500" />
            <span>{disabled ? '当前展品为只读展示态' : '提交后会按时间顺序加入反思时间线'}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onClear && (
              <Button
                type="button"
                variant="ghost"
                onClick={onClear}
                disabled={disabled || !value.length}
              >
                清空草稿
              </Button>
            )}
            <Button
              type="button"
              onClick={onSubmit}
              disabled={!canSubmit}
              isLoading={isSubmitting}
              className="gap-2"
            >
              <Sparkles className="h-4 w-4" />
              保存反思
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
