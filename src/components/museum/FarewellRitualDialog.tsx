import { useEffect } from 'react';
import { HeartHandshake, Lock, Sparkles } from 'lucide-react';
import { Button } from '../ui';

interface FarewellRitualDialogProps {
  isOpen: boolean;
  exhibitTitle?: string;
  reflectionCount?: number;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function FarewellRitualDialog({
  isOpen,
  exhibitTitle = '这件情绪展品',
  reflectionCount = 0,
  isSubmitting = false,
  onConfirm,
  onClose,
}: FarewellRitualDialogProps) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 py-8 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-[32px] border border-white/60 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(248,244,255,0.92)_100%)] shadow-[0_32px_90px_rgba(88,63,150,0.24)]">
        <div className="border-b border-white/60 px-6 py-5 md:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">
              <HeartHandshake className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary-600">道别确认</p>
              <h3 className="mt-1 text-2xl font-semibold text-gray-800">和这段情绪认真道别</h3>
              <p className="mt-2 text-sm leading-7 text-gray-600">
                确认后，{exhibitTitle} 会进入只读保留状态。原始内容和已有反思仍会被看见，但不会再新增新的记录。
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 px-6 py-5 md:px-8 md:py-6">
          <div className="rounded-[26px] border border-white/60 bg-white/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-gray-700">当前道别摘要</p>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  已记录 {reflectionCount} 条反思。确认后会写入独立道别状态，页面改为只读展示。
                </p>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary-100/70 bg-primary-50/80 px-3 py-1.5 text-xs font-medium text-primary-700">
                <Lock className="h-3.5 w-3.5" />
                确认后停止新增反思
              </span>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/60 bg-white/65 p-4">
              <HeartHandshake className="h-5 w-5 text-primary-500" />
              <p className="mt-3 text-sm font-medium text-gray-700">保留展品展示</p>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                情绪内容、AI 回应和时间线仍会保留，方便你之后回看。
              </p>
            </div>
            <div className="rounded-[24px] border border-white/60 bg-white/65 p-4">
              <Lock className="h-5 w-5 text-amber-500" />
              <p className="mt-3 text-sm font-medium text-gray-700">切换为只读</p>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                道别完成后，详情页不再接收新的反思输入，避免状态反复漂移。
              </p>
            </div>
            <div className="rounded-[24px] border border-white/60 bg-white/65 p-4">
              <Sparkles className="h-5 w-5 text-rose-400" />
              <p className="mt-3 text-sm font-medium text-gray-700">记录仪式节点</p>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                这一刻会作为独立的道别时间被记住，不与归档时间混用。
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-white/60 px-6 py-5 md:px-8">
          <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
            先保留一下
          </Button>
          <Button type="button" onClick={onConfirm} isLoading={isSubmitting} className="gap-2">
            <HeartHandshake className="h-4 w-4" />
            确认道别
          </Button>
        </div>
      </div>
    </div>
  );
}
