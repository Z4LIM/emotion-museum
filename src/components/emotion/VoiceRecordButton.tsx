import { motion } from 'framer-motion';
import { Mic, MicOff, AudioLines } from 'lucide-react';
import type { VoiceRecorderStatus } from '../../types/voice';

interface VoiceRecordButtonProps {
  status: VoiceRecorderStatus;
  elapsedMs: number;
  audioLevel: number;
  isSupported: boolean;
  onToggle: () => void;
}

function formatElapsed(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function VoiceRecordButton({
  status,
  elapsedMs,
  audioLevel,
  isSupported,
  onToggle,
}: VoiceRecordButtonProps) {
  const isRecording = status === 'recording' || status === 'transcribing';
  const visualLevel = Math.max(audioLevel, 0.08);
  const label = !isSupported
    ? '当前浏览器暂不支持录音识别'
    : isRecording
      ? '点击结束录音'
      : '点击开始录音';

  return (
    <div className="hero-voice-stage">
      <div className="voice-wave-shell" />
      <div className="ambient-ring opacity-70" style={{ width: '78%', animationDelay: '0.8s' }} />
      <div
        className={`voice-orbit-ring ${isRecording ? 'is-recording' : ''}`}
        style={
          isRecording
            ? {
                opacity: 0.45 + visualLevel * 0.55,
                transform: `scale(${1 + visualLevel * 0.12})`,
              }
            : undefined
        }
      />
      {isRecording &&
        Array.from({ length: 5 }).map((_, index) => (
          <span
            key={index}
            className="voice-ripple-layer is-recording"
            style={{
              animationDelay: `${index * 0.35}s`,
              inset: `${-8 - index * 10}%`,
              opacity: 0.3 + visualLevel * 0.6,
            }}
          />
        ))}

      <motion.div
        whileHover={isSupported ? { scale: 1.035, rotate: 2 } : undefined}
        whileTap={isSupported ? { scale: 0.96 } : undefined}
        className="relative"
      >
        <button
          type="button"
          aria-pressed={isRecording}
          aria-label={label}
          disabled={!isSupported}
          onClick={onToggle}
          className={`voice-core-button ${isRecording ? 'is-recording' : ''} ${!isSupported ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
          style={
            isRecording
              ? {
                  boxShadow: `
                    0 0 0 1px rgba(255,255,255,0.32),
                    0 ${36 + visualLevel * 12}px ${110 + visualLevel * 30}px rgba(106, 82, 180, ${0.32 + visualLevel * 0.08}),
                    0 0 ${110 + visualLevel * 50}px rgba(145,104,255,${0.46 + visualLevel * 0.18}),
                    0 0 ${36 + visualLevel * 28}px rgba(255,255,255,${0.08 + visualLevel * 0.14})
                  `,
                }
              : undefined
          }
        >
          <div className="absolute inset-[16%] rounded-full border border-white/18 bg-white/8 backdrop-blur-sm" />
          <div
            className="voice-core-ignite"
            style={
              isRecording
                ? {
                    opacity: 0.2 + visualLevel * 0.75,
                    transform: `scale(${0.88 + visualLevel * 0.24})`,
                  }
                : undefined
            }
          />
          <div
            className="voice-core-heart"
            style={
              isRecording
                ? {
                    opacity: 0.35 + visualLevel * 0.65,
                    transform: `scale(${0.92 + visualLevel * 0.2})`,
                  }
                : undefined
            }
          />
          <div
            className={`voice-core-glow ${isRecording ? 'is-recording' : ''}`}
            style={
              isRecording
                ? {
                    opacity: 0.56 + visualLevel * 0.44,
                    transform: `scale(${1 + visualLevel * 0.16})`,
                  }
                : undefined
            }
          />
          <span className="voice-spark voice-spark-a" />
          <span className="voice-spark voice-spark-b" />
          <span className="voice-spark voice-spark-c" />
          {isRecording ? (
            <motion.div
              animate={{
                scale: 1 + visualLevel * 0.18,
                opacity: 0.84 + visualLevel * 0.16,
                filter: `drop-shadow(0 0 ${18 + visualLevel * 28}px rgba(255,255,255,${0.38 + visualLevel * 0.36}))`,
              }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="relative z-10 flex flex-col items-center justify-center gap-3"
            >
              <AudioLines className="h-14 w-14 text-white drop-shadow-[0_0_22px_rgba(255,255,255,0.55)] md:h-16 md:w-16" />
              <div className="flex items-end gap-1.5">
                {[0.62, 0.94, 0.74, 1.08].map((factor, index) => (
                  <motion.span
                    key={factor}
                    className="voice-meter-bar"
                    animate={{
                      scaleY: 0.35 + Math.min(1, visualLevel * factor + index * 0.05),
                      opacity: 0.55 + Math.min(0.45, visualLevel * 0.5),
                    }}
                    transition={{ duration: 0.12, ease: 'easeOut' }}
                  />
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              animate={isSupported ? { scale: [1, 1.06, 1], rotate: [0, -3, 0, 3, 0] } : undefined}
              transition={isSupported ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' } : undefined}
              className="relative z-10 flex flex-col items-center justify-center"
            >
              {isSupported ? (
                <Mic className="h-14 w-14 text-white drop-shadow-[0_0_22px_rgba(255,255,255,0.55)] md:h-16 md:w-16" />
              ) : (
                <MicOff className="h-14 w-14 text-white/90 md:h-16 md:w-16" />
              )}
            </motion.div>
          )}
        </button>
      </motion.div>
      {isRecording && (
        <div className="pointer-events-none absolute bottom-6 left-1/2 z-10 -translate-x-1/2">
          <div className="voice-timer-chip">{formatElapsed(elapsedMs)}</div>
        </div>
      )}
    </div>
  );
}
