import { useEffect, useState } from 'react';
import { CircleAlert, FlaskConical, ShieldCheck } from 'lucide-react';
import { Button } from '../ui';

interface TrialModeDialogProps {
  isOpen: boolean;
  title?: string;
  description?: string;
  onConfirm: (rememberChoice: boolean) => void;
  onClose: (rememberChoice: boolean) => void;
}

export function TrialModeDialog({
  isOpen,
  title = '欢迎来到试运营阶段',
  description = '当前首页会优先验证语音入口、重构预览和提示记忆闭环。你随时可以关闭说明，并继续通过文字完成主要流程。',
  onConfirm,
  onClose,
}: TrialModeDialogProps) {
  const [rememberChoice, setRememberChoice] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setRememberChoice(true);
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 px-4 py-8 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-[32px] border border-white/60 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(248,244,255,0.92)_100%)] shadow-[0_30px_90px_rgba(88,63,150,0.22)]">
        <div className="border-b border-white/60 px-6 py-5 md:px-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-primary-600">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary-600">First Visit Notice</p>
              <h3 className="mt-1 text-2xl font-semibold text-gray-800">{title}</h3>
              <p className="mt-2 text-sm leading-7 text-gray-600">{description}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4 px-6 py-5 md:px-8 md:py-6">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/60 bg-white/65 p-4">
              <ShieldCheck className="h-5 w-5 text-primary-500" />
              <p className="mt-3 text-sm font-medium text-gray-700">文字主流程优先</p>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                即使语音或预览不可用，也不影响你继续输入和生成结果。
              </p>
            </div>
            <div className="rounded-[24px] border border-white/60 bg-white/65 p-4">
              <FlaskConical className="h-5 w-5 text-amber-500" />
              <p className="mt-3 text-sm font-medium text-gray-700">功能持续试验中</p>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                语音补充、柔化预览和提示策略都可能继续微调。
              </p>
            </div>
            <div className="rounded-[24px] border border-white/60 bg-white/65 p-4">
              <CircleAlert className="h-5 w-5 text-rose-400" />
              <p className="mt-3 text-sm font-medium text-gray-700">说明支持本地记忆</p>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                你可以选择记住本次关闭状态，避免后续访问重复打断。
              </p>
            </div>
          </div>

          <label className="flex items-start gap-3 rounded-[24px] border border-white/60 bg-white/70 px-4 py-3 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={rememberChoice}
              onChange={(event) => setRememberChoice(event.target.checked)}
              className="mt-1 h-4 w-4 rounded border-gray-300 text-primary-500 focus:ring-primary-300"
            />
            <span>
              记住本次选择。
              <span className="ml-1 text-gray-500">关闭后，下次访问按本地记忆规则决定是否再次展示。</span>
            </span>
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-3 border-t border-white/60 px-6 py-5 md:px-8">
          <Button type="button" variant="ghost" onClick={() => onClose(rememberChoice)}>
            稍后再看
          </Button>
          <Button type="button" onClick={() => onConfirm(rememberChoice)}>
            我知道了，继续输入
          </Button>
        </div>
      </div>
    </div>
  );
}
