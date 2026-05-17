import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Star, Users, Sparkles } from 'lucide-react';
import { Card } from '../components/ui';
import {
  EmotionInputBox,
  EmotionTagSelector,
  SubmitEmotionButton,
  TrialModeBanner,
  TrialModeDialog,
  VoiceInputPanel,
  VoiceRecordButton,
  useVoiceRecorder,
  EmotionBubble,
  AICompanionHint,
  SilentModeToggle,
} from '../components/emotion';
import { TransitionOverlay } from '../components/emotion/TransitionOverlay';
import { ProgressStatusBar } from '../components/progress';
import { FloatAnimation, StaggerChildren, homeItemVariants, SlideUp } from '../components/motion';
import { trialLogsStorage } from '../lib/storage';
import { useEmotionStore, useUIStore, useProgressStore } from '../stores';
import { generateEmotionResult, generateRewritePreview } from '../lib/rules';

const features = [
  { icon: Heart, title: '情绪被接住', desc: '你的每一次表达都会被温柔承接，先被理解，再被安放。' },
  { icon: Star, title: '发现共鸣', desc: '在星空里，看见情绪的共振' },
  { icon: Users, title: '不再孤单', desc: '同频样本与共鸣回应会提醒你，原来很多人也走过相似的夜晚。' },
];

export default function HomePage() {
  const navigate = useNavigate();
  const {
    draft,
    selectedTag,
    inputMode,
    trialModeNoticeSeen,
    trialModeDialogDismissed,
    setDraft,
    setResult,
    setIsSubmitting,
    isSubmitting,
    isRecording,
    transcriptDraft,
    recordingError,
    recordingSupported,
    setIsRecording,
    setTranscriptDraft,
    setRecordingError,
    setRecordingSupported,
    setTrialModeNoticeSeen,
    setTrialModeDialogDismissed,
    responseMode,
    addAIEnhance,
    undoAIEnhance,
    redoAIEnhance,
    canUndoAIEnhance: canUndo,
    canRedoAIEnhance: canRedo,
  } = useEmotionStore();
  const { addToast } = useUIStore();
  const { recordSubmission } = useProgressStore();
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const previousInputModeRef = useRef(inputMode);
  const [isTrialDialogOpen, setIsTrialDialogOpen] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);

  const voiceRecorder = useVoiceRecorder({
    initialText: draft,
    onTranscript: ({ combinedText, interimText, finalText }) => {
      setDraft(combinedText, { source: 'voice' });
      setTranscriptDraft(interimText || finalText);
    },
    onRecordingChange: setIsRecording,
    onSupportChange: setRecordingSupported,
    onError: setRecordingError,
  });

  useEffect(() => {
    if (recordingError) {
      addToast(recordingError, 'error');
    }
  }, [addToast, recordingError]);

  useEffect(() => {
    if (!trialModeNoticeSeen) {
      setIsTrialDialogOpen(true);
    }
  }, [trialModeNoticeSeen]);

  useEffect(() => {
    if (previousInputModeRef.current === inputMode) {
      return;
    }

    trialLogsStorage.append({
      type: 'input-mode-changed',
      summary: `输入模式已切换为 ${inputMode}`,
      source: 'home',
      inputMode,
      metadata: {
        from: previousInputModeRef.current,
        to: inputMode,
      },
      contentPreview: draft,
    });
    previousInputModeRef.current = inputMode;
  }, [draft, inputMode]);

  const transcriptHint = isRecording
    ? transcriptDraft
      ? `正在写入：${transcriptDraft}`
      : '正在倾听中，识别到的文字会实时出现'
    : transcriptDraft
      ? '录音完成，文字已写入输入栏'
      : null;

  const inputModeSummary = useMemo(() => {
    switch (inputMode) {
      case 'voice':
        return '当前内容主要来自语音入口，继续书写会自动合并为混合输入。';
      case 'mixed':
        return '你正在使用混合输入，Hero 主入口和工具栏副入口共用同一份草稿。';
      case 'preview':
        return '当前草稿来自已采用的预览稿，仍然可以继续手动编辑或再次生成预览。';
      default:
        return '当前以文字为主，你也可以随时用 Hero 主入口或工具栏补录一句。';
    }
  }, [inputMode]);

  const handleSubmit = () => {
    if (!draft.trim()) {
      addToast('请输入你的情绪', 'error');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const result = generateEmotionResult(draft, selectedTag || undefined);
      setResult(result);
      setIsSubmitting(false);
      recordSubmission();
      trialLogsStorage.append({
        type: 'result-generated',
        summary: '已从首页主流程生成结果页',
        source: 'home',
        inputMode,
        contentPreview: draft,
        metadata: {
          selectedTag: selectedTag || 'overthinking',
          starNodeCount: result.starMapNodes.length,
          sampleCount: result.frequencySamples.length,
        },
      });
      setIsTransitioning(true);
      navigate('/result');
    }, 800);
  };

  const handleVoiceToggle = async () => {
    if (!recordingSupported) {
      addToast('当前浏览器暂不支持录音识别，请直接在输入框里写下情绪。', 'error');
      return;
    }

    if (voiceRecorder.isRecording) {
      voiceRecorder.stopRecognition();
      return;
    }

    setRecordingError(null);
    setTranscriptDraft('');
    await voiceRecorder.startRecognition();
  };

  const handleAIEnhance = () => {
    const normalizedDraft = draft.trim();
    if (!normalizedDraft) {
      addToast('先写下一点情绪内容，再使用 AI 增强。', 'error');
      return;
    }

    if (voiceRecorder.isRecording) {
      addToast('请先结束录音，再使用 AI 增强。', 'info');
      return;
    }

    setIsEnhancing(true);

    window.setTimeout(() => {
      try {
        const enhanced = generateRewritePreview(normalizedDraft, selectedTag || undefined).trim();
        if (!enhanced) {
          throw new Error('empty-enhance');
        }

        const record = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          originalText: normalizedDraft,
          enhancedText: enhanced,
          emotionTag: selectedTag || 'overthinking',
          createdAt: new Date().toISOString(),
        };

        addAIEnhance(record);
        trialLogsStorage.append({
          type: 'ai-enhance',
          summary: '已使用 AI 增强表达',
          source: 'home',
          inputMode,
          contentPreview: normalizedDraft,
          metadata: {
            enhancedLength: enhanced.length,
            emotionTag: selectedTag || 'overthinking',
          },
        });
        addToast('AI 增强完成，你可以撤销或继续编辑。', 'success');
      } catch {
        addToast('AI 增强失败，请稍后重试。', 'error');
      } finally {
        setIsEnhancing(false);
      }
    }, 800);
  };

  const handleUndo = () => {
    undoAIEnhance();
    addToast('已撤销 AI 增强', 'info');
  };

  const handleRedo = () => {
    redoAIEnhance();
    addToast('已重做 AI 增强', 'info');
  };

  const handleFocusInput = () => {
    inputRef.current?.focus();
  };

  const handleTrialDialogConfirm = (rememberChoice: boolean) => {
    if (rememberChoice) {
      setTrialModeNoticeSeen(true);
    }
    trialLogsStorage.append({
      type: 'trial-dialog-confirmed',
      summary: '已确认试运营说明并继续输入',
      source: 'home',
      inputMode,
      metadata: {
        rememberChoice,
      },
    });
    setIsTrialDialogOpen(false);
  };

  const handleTrialDialogClose = (rememberChoice: boolean) => {
    if (rememberChoice) {
      setTrialModeNoticeSeen(true);
    }
    trialLogsStorage.append({
      type: 'trial-dialog-closed',
      summary: '已关闭试运营说明弹层',
      source: 'home',
      inputMode,
      metadata: {
        rememberChoice,
      },
    });
    setIsTrialDialogOpen(false);
  };

  const handleTrialBannerClose = () => {
    trialLogsStorage.append({
      type: 'trial-banner-dismissed',
      summary: '已关闭首页试运营提示横幅',
      source: 'home',
      inputMode,
    });
    setTrialModeDialogDismissed(true);
  };

  return (
    <div className="min-h-[calc(100vh-200px)] px-4 py-8 md:py-12 lg:py-16">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:gap-10">
        {!trialModeDialogDismissed && (
          <SlideUp preset="home">
            <TrialModeBanner
              onClose={handleTrialBannerClose}
              onLearnMore={() => setIsTrialDialogOpen(true)}
            />
          </SlideUp>
        )}

        <SlideUp preset="home" delay={0.06}>
          <ProgressStatusBar />
        </SlideUp>

        <section className="relative overflow-hidden rounded-[40px] px-5 py-8 md:px-8 md:py-10 lg:px-10 lg:py-14">
          <div className="absolute inset-0 rounded-[40px] bg-white/25 backdrop-blur-[6px]" />
          <div className="absolute inset-0 rounded-[40px] border border-white/35" />
          <div className="relative grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
            <SlideUp preset="home" className="hero-copy-stack max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="section-eyebrow">Dreamlike Healing Experience</span>
                <span className={`voice-status-pill ${isRecording ? 'is-recording' : ''}`}>
                  <span className={`h-2 w-2 rounded-full ${isRecording ? 'bg-white' : 'bg-primary-400'}`} />
                  {isRecording ? '正在录音' : '支持可说可写'}
                </span>
              </div>
              <div>
                <h1 className="text-shadow-soft text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
                  <span className="gradient-text">情绪博物馆</span>
                  <span className="mt-3 block text-2xl font-semibold leading-snug text-gray-700 md:text-3xl lg:text-4xl">
                    你说出口的情绪，会被这个时代轻轻接住
                  </span>
                </h1>
              </div>
              <div className="space-y-3">
                <p className="max-w-2xl text-lg leading-8 text-gray-600 md:text-xl">
                  今天，你的情绪是什么颜色的？
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
                <span className="rounded-full border border-white/45 bg-white/55 px-3 py-1.5 backdrop-blur-md">
                  手机、平板、桌面均可使用
                </span>
                <span className="rounded-full border border-white/45 bg-white/55 px-3 py-1.5 backdrop-blur-md">
                  文本仅保存在本地
                </span>
              </div>
            </SlideUp>

            <SlideUp preset="home" delay={0.12} className="relative">
              <VoiceInputPanel
                status={voiceRecorder.status}
                isSupported={recordingSupported}
                recordingError={recordingError}
                transcriptHint={transcriptHint}
                secondaryActionLabel="去输入舱补一句"
                onSecondaryAction={handleFocusInput}
              >
                <VoiceRecordButton
                  status={voiceRecorder.status}
                  elapsedMs={voiceRecorder.elapsedMs}
                  audioLevel={voiceRecorder.audioLevel}
                  isSupported={recordingSupported}
                  onToggle={handleVoiceToggle}
                />
              </VoiceInputPanel>
            </SlideUp>
          </div>
        </section>

        <SlideUp preset="home" delay={0.18}>
          <Card variant="glass" className="p-5 md:p-7 lg:p-9">
            <div className="mb-6 grid gap-4 lg:grid-cols-[1.08fr_0.92fr] lg:items-end">
              <div>
                <span className="section-eyebrow mb-3">Write Or Speak Your Feeling</span>
                <h2 className="text-2xl font-semibold text-gray-800 md:text-3xl">
                  把此刻的情绪放进这座浅色治愈系的输入舱
                </h2>
              </div>
              <p className="max-w-lg text-sm leading-7 text-gray-500">
                无论是刚刚录下来的声音，还是你一点一点敲下的文字，都会先落在这张浅色输入卡里，再被点亮成结果页。
              </p>
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
              <div className="space-y-3">
                <div className="rounded-[32px] bg-[linear-gradient(180deg,rgba(255,255,255,0.84)_0%,rgba(248,245,255,0.72)_100%)] p-3 shadow-[0_24px_56px_rgba(139,111,202,0.12)]">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs text-gray-400">此刻的你</span>
                    <EmotionBubble draft={draft} selectedTag={selectedTag} inputMode={inputMode} />
                  </div>
                  <EmotionInputBox
                    ref={inputRef}
                    value={draft}
                    onChange={(value) => {
                      setDraft(value, { source: 'text' });
                    }}
                    isRecording={isRecording}
                    transcriptHint={transcriptHint}
                    inputMode={inputMode}
                    voiceStatus={voiceRecorder.status}
                    isVoiceSupported={recordingSupported}
                    onVoiceToggle={handleVoiceToggle}
                    onAIEnhance={handleAIEnhance}
                    onUndo={handleUndo}
                    onRedo={handleRedo}
                    canUndo={canUndo}
                    canRedo={canRedo}
                    isEnhancing={isEnhancing}
                  />
                </div>
                <AICompanionHint selectedTag={selectedTag} draftLength={draft.length} />
              </div>

              <div className="space-y-5">
                <div className="rounded-[28px] border border-white/55 bg-[linear-gradient(180deg,rgba(255,255,255,0.82)_0%,rgba(250,246,255,0.68)_100%)] p-5 backdrop-blur-xl">
                  <p className="mb-3 text-sm font-medium text-gray-700">当前主流程状态</p>
                  <p className="text-sm leading-7 text-gray-600">{inputModeSummary}</p>
                </div>
                <div className="rounded-[28px] border border-white/55 bg-[linear-gradient(180deg,rgba(255,255,255,0.82)_0%,rgba(250,246,255,0.68)_100%)] p-5 backdrop-blur-xl">
                  <p className="mb-3 text-sm font-medium text-gray-700">选一个更贴近此刻的情绪标签</p>
                  <EmotionTagSelector />
                </div>
                <SilentModeToggle />
                <div className="rounded-[28px] border border-white/55 bg-[linear-gradient(180deg,rgba(255,255,255,0.82)_0%,rgba(250,246,255,0.68)_100%)] p-5 backdrop-blur-xl">
                  <p className="mb-3 text-sm font-medium text-gray-700">准备好后，让它被点亮成结果页</p>
                  <SubmitEmotionButton
                    onClick={handleSubmit}
                    disabled={!draft.trim() || isEnhancing}
                    isLoading={isSubmitting}
                    silentMode={responseMode === 'silent'}
                  />
                </div>
              </div>
            </div>

          </Card>
        </SlideUp>

        <section className="order-last md:order-none">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <span className="section-eyebrow mb-2">What Happens Next</span>
              <p className="text-sm leading-7 text-gray-500">
                写下或说出的情绪，会被转化为更具体、更有共鸣感的展示体验。
              </p>
            </div>
            <Sparkles className="hidden h-5 w-5 text-primary-400 md:block" />
          </div>

          <StaggerChildren preset="home" className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {features.map((feature) => (
              <motion.div key={feature.title} variants={homeItemVariants}>
                <FloatAnimation preset="gentle" className="h-full">
                  <Card variant="exhibit" className="h-full p-6 text-left" hover>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/70 shadow-lg shadow-primary-100/50">
                      <feature.icon className="h-6 w-6 text-primary-500" />
                    </div>
                    <h3 className="mb-2 text-lg font-semibold text-gray-800">{feature.title}</h3>
                    <p className="text-sm leading-7 text-gray-600">{feature.desc}</p>
                  </Card>
                </FloatAnimation>
              </motion.div>
            ))}
          </StaggerChildren>
        </section>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="text-center"
        >
          <p className="text-sm text-gray-400">
            情绪文本仅保存在你的浏览器中，不会上传到任何服务器
          </p>
        </motion.div>
      </div>

      <TrialModeDialog
        isOpen={isTrialDialogOpen}
        onConfirm={handleTrialDialogConfirm}
        onClose={handleTrialDialogClose}
      />
      <TransitionOverlay isVisible={isTransitioning} />
    </div>
  );
}
