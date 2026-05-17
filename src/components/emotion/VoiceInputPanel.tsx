import { motion } from 'framer-motion';
import { AudioLines, Mic, MicOff, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import type { VoiceRecorderStatus } from '../../types/voice';
import { Button, Card } from '../ui';

interface VoiceInputPanelProps {
  status: VoiceRecorderStatus;
  isSupported: boolean;
  recordingError?: string | null;
  transcriptHint?: string | null;
  secondaryActionLabel?: string;
  secondaryActionDisabled?: boolean;
  onSecondaryAction?: () => void;
  children?: ReactNode;
}

function getStatusCopy(status: VoiceRecorderStatus, isSupported: boolean) {
  if (!isSupported) {
    return {
      badge: '语音暂不可用',
      title: '当前环境不支持录音识别',
      description: '你仍然可以继续使用文字输入，把此刻的感受慢慢写下来。',
      icon: MicOff,
    };
  }

  switch (status) {
    case 'recording':
      return {
        badge: '主入口进行中',
        title: '正在倾听你的声音',
        description: '再次点击主录音区即可结束录音，识别到的内容会继续写入输入舱。',
        icon: AudioLines,
      };
    case 'transcribing':
      return {
        badge: '整理语音中',
        title: '正在把声音整理成文字',
        description: '稍等片刻，识别结果会以尽量不打断输入的方式回填到草稿区。',
        icon: Sparkles,
      };
    case 'error':
      return {
        badge: '已降级为文字输入',
        title: '本次录音没有成功完成',
        description: '你可以直接改用文字继续表达，不会影响后续生成结果页。',
        icon: MicOff,
      };
    default:
      return {
        badge: '支持可说可写',
        title: '先说一句，或从文字开始都可以',
        description: 'Hero 区承担主录音入口，输入框工具栏保留副入口，方便在书写中随时补充一句。',
        icon: Mic,
      };
  }
}

export function VoiceInputPanel({
  status,
  isSupported,
  recordingError = null,
  transcriptHint = null,
  secondaryActionLabel = '在输入框里补一句',
  secondaryActionDisabled = false,
  onSecondaryAction,
  children,
}: VoiceInputPanelProps) {
  const statusCopy = getStatusCopy(status, isSupported);
  const StatusIcon = statusCopy.icon;
  const isBusy = status === 'recording' || status === 'transcribing';

  return (
    <Card
      variant="glass"
      className="relative overflow-hidden rounded-[36px] border border-white/45 bg-[linear-gradient(180deg,rgba(255,255,255,0.84)_0%,rgba(245,239,255,0.74)_100%)] p-6 md:p-7"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(196,181,253,0.24),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.55),transparent_35%)]" />
      <div className="relative space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-3">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium backdrop-blur-md ${
                isBusy
                  ? 'border-primary-200 bg-primary-100/80 text-primary-700'
                  : 'border-white/60 bg-white/65 text-gray-600'
              }`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {statusCopy.badge}
            </span>
            <div className="space-y-2">
              <h2 className="text-2xl font-semibold text-gray-800 md:text-3xl">{statusCopy.title}</h2>
              <p className="max-w-2xl text-sm leading-7 text-gray-600 md:text-base">
                {statusCopy.description}
              </p>
            </div>
          </div>

          <div className="rounded-[24px] border border-white/55 bg-white/55 px-4 py-3 text-sm text-gray-500 shadow-[0_18px_40px_rgba(139,111,202,0.08)] backdrop-blur-md">
            <p>首次使用会请求麦克风权限</p>
            <p className="mt-1">识别失败时保持文字主流程可用</p>
          </div>
        </div>

        {children && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="flex justify-center"
          >
            {children}
          </motion.div>
        )}

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="rounded-[24px] border border-white/55 bg-white/60 px-4 py-3 text-sm leading-7 text-gray-600 backdrop-blur-md">
            <p className="font-medium text-gray-700">状态提示</p>
            <p className="mt-1">
              {recordingError
                ? recordingError
                : transcriptHint || '点击主录音区开始说话，也可以先写下几个词，再用语音补充细节。'}
            </p>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              disabled={secondaryActionDisabled}
              onClick={onSecondaryAction}
              className="border border-white/55 bg-white/55 text-gray-700"
            >
              {secondaryActionLabel}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
