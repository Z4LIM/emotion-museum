import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { AudioLines, Mic, MicOff, Sparkles, Undo2, Redo2 } from 'lucide-react';
import type { EmotionInputMode } from '../../types';
import type { VoiceRecorderStatus } from '../../types/voice';

interface EmotionInputBoxProps {
  value: string;
  onChange: (value: string) => void;
  isRecording?: boolean;
  transcriptHint?: string | null;
  inputMode?: EmotionInputMode;
  voiceStatus?: VoiceRecorderStatus;
  isVoiceSupported?: boolean;
  onVoiceToggle?: () => void;
  onAIEnhance?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  isEnhancing?: boolean;
}

const inputModeLabels: Record<EmotionInputMode, string> = {
  text: '文字输入中',
  voice: '语音输入中',
  mixed: '混合输入中',
  preview: '已采用预览稿',
};

function getVoiceActionCopy(status: VoiceRecorderStatus, isSupported: boolean) {
  if (!isSupported) {
    return {
      label: '当前环境不支持录音',
      icon: MicOff,
    };
  }

  if (status === 'recording' || status === 'transcribing') {
    return {
      label: '结束工具栏录音',
      icon: AudioLines,
    };
  }

  return {
    label: '从工具栏补一句',
    icon: Mic,
  };
}

export const EmotionInputBox = forwardRef<HTMLTextAreaElement, EmotionInputBoxProps>(
  (
    {
      value,
      onChange,
      isRecording = false,
      transcriptHint = null,
      inputMode = 'text',
      voiceStatus = 'idle',
      isVoiceSupported = true,
      onVoiceToggle,
      onAIEnhance,
      onUndo,
      onRedo,
      canUndo = false,
      canRedo = false,
      isEnhancing = false,
    },
    ref
  ) => {
    const maxLength = 500;
    const voiceAction = getVoiceActionCopy(voiceStatus, isVoiceSupported);
    const VoiceActionIcon = voiceAction.icon;

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const nextValue = e.target.value;
      if (nextValue.length <= maxLength) {
        onChange(nextValue);
      }
    };

    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative rounded-[28px] bg-[linear-gradient(180deg,rgba(255,255,255,0.95)_0%,rgba(251,247,255,0.9)_100%)] p-3 shadow-[0_24px_60px_rgba(140,110,205,0.12)]"
      >
        <div className="absolute -top-24 -right-20 w-48 h-48 bg-gradient-to-br from-purple-200/30 to-pink-200/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-40 h-40 bg-gradient-to-tr from-blue-200/25 to-purple-200/20 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative voice-transcript-glow rounded-[24px] px-1 pb-1 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <motion.span 
                className="rounded-full border border-white/60 bg-white/70 px-3 py-1 text-xs font-medium text-gray-700 backdrop-blur-md"
                animate={{ 
                  scale: isRecording ? [1, 1.05, 1] : 1 
                }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              >
                {isRecording ? '正在倾听你的声音' : '此刻的你'}
              </motion.span>
              <span className="rounded-full border border-purple-200/70 bg-gradient-to-r from-purple-50 to-pink-50/80 px-3 py-1 text-xs font-medium text-purple-700 shadow-sm">
                {inputModeLabels[inputMode]}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-gray-500">{isRecording ? '实时写入中...' : '慢慢写，不必着急'}</span>
              {onVoiceToggle && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onVoiceToggle}
                  disabled={!isVoiceSupported}
                  className="inline-flex items-center gap-2 rounded-full border border-white/70 bg-gradient-to-r from-white to-purple-50/80 px-3 py-1.5 text-xs font-medium text-gray-700 transition-all hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <VoiceActionIcon className="h-3.5 w-3.5" />
                  {voiceAction.label}
                </motion.button>
              )}
            </div>
          </div>

          <textarea
            ref={ref}
            value={value}
            onChange={handleChange}
            disabled={isEnhancing}
            placeholder="在这里写下你的情绪...可以是此刻的想法、感受，或者想说却无处说的话"
            className="input-base min-h-[220px] resize-none border-white/65 bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(249,245,255,0.95)_100%)] pt-6 text-base leading-relaxed text-gray-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_14px_32px_rgba(145,104,255,0.08)] disabled:opacity-60 disabled:cursor-wait"
          />

          <div className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2">
            <motion.span 
              className={`text-xs font-medium ${value.length > maxLength * 0.9 ? 'text-purple-600' : 'text-gray-400'}`}
              animate={{ 
                color: value.length > maxLength * 0.9 ? ['#7c3aed', '#a855f7', '#7c3aed'] : 'currentColor' 
              }}
              transition={{ duration: 1, repeat: value.length > maxLength * 0.9 ? Infinity : 0 }}
            >
              {value.length}/{maxLength}
            </motion.span>
          </div>
        </div>

        {/* AI增强工具栏 */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-2">
          <div className="flex items-center gap-2">
            {onUndo && (
              <motion.button
                whileHover={{ scale: canUndo ? 1.03 : 1 }}
                whileTap={{ scale: canUndo ? 0.97 : 1 }}
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-gradient-to-r from-white to-purple-50/70 px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
                title="撤销AI增强"
              >
                <Undo2 className="h-3.5 w-3.5" />
                撤销
              </motion.button>
            )}
            {onRedo && (
              <motion.button
                whileHover={{ scale: canRedo ? 1.03 : 1 }}
                whileTap={{ scale: canRedo ? 0.97 : 1 }}
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-gradient-to-r from-white to-purple-50/70 px-3 py-1.5 text-xs font-medium text-gray-600 transition-all hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
                title="重做AI增强"
              >
                <Redo2 className="h-3.5 w-3.5" />
                重做
              </motion.button>
            )}
          </div>

          {onAIEnhance && (
            <motion.button
              whileHover={{ scale: value.trim() && !isEnhancing ? 1.02 : 1 }}
              whileTap={{ scale: value.trim() && !isEnhancing ? 0.98 : 1 }}
              type="button"
              onClick={onAIEnhance}
              disabled={!value.trim() || isEnhancing}
              className="inline-flex items-center gap-2 rounded-full border border-purple-200 bg-gradient-to-r from-purple-50 via-pink-50 to-purple-100/60 px-4 py-2 text-sm font-semibold text-purple-700 transition-all hover:shadow-lg hover:shadow-purple-200/40 hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
            >
              {isEnhancing ? (
                <motion.div 
                  className="flex items-center gap-2"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 0.3 }}
                >
                  <Sparkles className="h-4 w-4" />
                  增强中...
                </motion.div>
              ) : (
                <motion.div 
                  className="flex items-center gap-2"
                  animate={{ 
                    y: [0, -1, 0],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Sparkles className="h-4 w-4" />
                  AI 增强表达
                </motion.div>
              )}
            </motion.button>
          )}
        </div>

        {transcriptHint && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-x-6 -bottom-11 text-center"
          >
            <span className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-white to-purple-50/80 px-3 py-1 text-sm text-purple-600 shadow-md border border-purple-100">
              <Sparkles className="h-3.5 w-3.5" />
              {transcriptHint}
            </span>
          </motion.div>
        )}
      </motion.div>
    );
  }
);

EmotionInputBox.displayName = 'EmotionInputBox';
