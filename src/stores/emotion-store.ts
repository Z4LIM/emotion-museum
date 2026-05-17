import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AiResponseMode, EmotionInputMode, EmotionResult, EmotionTag } from '../types';

type DraftUpdateSource = 'text' | 'voice' | 'preview' | 'ai-enhance';

interface SetDraftOptions {
  source?: DraftUpdateSource;
}

interface AIEnhanceRecord {
  id: string;
  originalText: string;
  enhancedText: string;
  emotionTag: string;
  createdAt: string;
}

const DEFAULT_INPUT_MODE: EmotionInputMode = 'text';

function resolveVoiceInputMode(state: Pick<EmotionStore, 'draft' | 'inputMode'>): EmotionInputMode {
  if (state.inputMode === 'mixed') {
    return 'mixed';
  }

  if (state.inputMode === 'voice') {
    return 'voice';
  }

  return state.draft.trim() ? 'mixed' : 'voice';
}

function resolveEditableInputMode(state: Pick<EmotionStore, 'inputMode' | 'transcriptDraft'>): EmotionInputMode {
  if (state.inputMode === 'voice' || state.inputMode === 'mixed') {
    return state.inputMode;
  }

  return state.transcriptDraft.trim() ? 'mixed' : 'text';
}

function createInitialEmotionState() {
  return {
    draft: '',
    selectedTag: null,
    result: null,
    isSubmitting: false,
    isRecording: false,
    transcriptDraft: '',
    recordingError: null,
    recordingSupported: true,
    inputMode: DEFAULT_INPUT_MODE,
    rewritePreview: null,
    isPreviewGenerating: false,
    trialModeNoticeSeen: false,
    trialModeDialogDismissed: false,
    responseMode: 'empathy' as AiResponseMode,
    aiEnhanceHistory: [] as AIEnhanceRecord[],
    currentEnhanceIndex: -1,
    canUndoAIEnhance: false,
    canRedoAIEnhance: false,
  };
}

interface EmotionStore {
  draft: string;
  selectedTag: EmotionTag | null;
  result: EmotionResult | null;
  isSubmitting: boolean;
  isRecording: boolean;
  transcriptDraft: string;
  recordingError: string | null;
  recordingSupported: boolean;
  inputMode: EmotionInputMode;
  rewritePreview: string | null;
  isPreviewGenerating: boolean;
  trialModeNoticeSeen: boolean;
  trialModeDialogDismissed: boolean;
  responseMode: AiResponseMode;
  aiEnhanceHistory: AIEnhanceRecord[];
  currentEnhanceIndex: number;
  canUndoAIEnhance: boolean;
  canRedoAIEnhance: boolean;

  setDraft: (draft: string, options?: SetDraftOptions) => void;
  setSelectedTag: (tag: EmotionTag | null) => void;
  setResult: (result: EmotionResult | null) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setIsRecording: (isRecording: boolean) => void;
  setTranscriptDraft: (transcriptDraft: string) => void;
  setRecordingError: (recordingError: string | null) => void;
  setRecordingSupported: (recordingSupported: boolean) => void;
  setInputMode: (inputMode: EmotionInputMode) => void;
  setRewritePreview: (rewritePreview: string | null) => void;
  setIsPreviewGenerating: (isPreviewGenerating: boolean) => void;
  setTrialModeNoticeSeen: (trialModeNoticeSeen: boolean) => void;
  setTrialModeDialogDismissed: (trialModeDialogDismissed: boolean) => void;
  setResponseMode: (mode: AiResponseMode) => void;
  adoptRewritePreview: () => void;
  returnToDraftEditing: () => void;
  addAIEnhance: (record: AIEnhanceRecord) => void;
  undoAIEnhance: () => void;
  redoAIEnhance: () => void;
  reset: () => void;
}

export const useEmotionStore = create<EmotionStore>()(
  persist(
    (set) => ({
      ...createInitialEmotionState(),

      setDraft: (draft, options) =>
        set((state) => {
          const source = options?.source ?? (state.isRecording ? 'voice' : 'text');

          if (source === 'preview') {
            return {
              draft,
              inputMode: 'preview' as EmotionInputMode,
              transcriptDraft: '',
              isRecording: false,
              isPreviewGenerating: false,
            };
          }

          if (source === 'text' && state.aiEnhanceHistory.length > 0) {
            return {
              draft,
              inputMode: source === 'voice' ? resolveVoiceInputMode(state) : resolveEditableInputMode(state),
              rewritePreview: state.rewritePreview ? null : state.rewritePreview,
              transcriptDraft: source === 'text' && !state.isRecording ? '' : state.transcriptDraft,
              aiEnhanceHistory: [],
              currentEnhanceIndex: -1,
              canUndoAIEnhance: false,
              canRedoAIEnhance: false,
            };
          }

          return {
            draft,
            inputMode: source === 'voice' ? resolveVoiceInputMode(state) : resolveEditableInputMode(state),
            rewritePreview: state.rewritePreview ? null : state.rewritePreview,
            transcriptDraft: source === 'text' && !state.isRecording ? '' : state.transcriptDraft,
          };
        }),
      setSelectedTag: (tag) => set({ selectedTag: tag }),
      setResult: (result) => set({ result }),
      setIsSubmitting: (isSubmitting) => set({ isSubmitting }),
      setIsRecording: (isRecording) =>
        set((state) => ({
          isRecording,
          inputMode: isRecording ? resolveVoiceInputMode(state) : state.inputMode,
        })),
      setTranscriptDraft: (transcriptDraft) =>
        set((state) => ({
          transcriptDraft,
          inputMode: transcriptDraft.trim() ? resolveVoiceInputMode(state) : state.inputMode,
          rewritePreview: transcriptDraft.trim() && state.rewritePreview ? null : state.rewritePreview,
        })),
      setRecordingError: (recordingError) => set({ recordingError }),
      setRecordingSupported: (recordingSupported) => set({ recordingSupported }),
      setInputMode: (inputMode) => set({ inputMode }),
      setRewritePreview: (rewritePreview) =>
        set((state) => ({
          rewritePreview,
          isPreviewGenerating: false,
          inputMode:
            rewritePreview || state.inputMode !== 'preview'
              ? state.inputMode
              : resolveEditableInputMode(state),
        })),
      setIsPreviewGenerating: (isPreviewGenerating) => set({ isPreviewGenerating }),
      setTrialModeNoticeSeen: (trialModeNoticeSeen) => set({ trialModeNoticeSeen }),
      setTrialModeDialogDismissed: (trialModeDialogDismissed) => set({ trialModeDialogDismissed }),
      setResponseMode: (mode) => set({ responseMode: mode }),
      adoptRewritePreview: () =>
        set((state) => {
          if (!state.rewritePreview?.trim()) {
            return {};
          }

          return {
            draft: state.rewritePreview,
            inputMode: 'preview' as EmotionInputMode,
            rewritePreview: null,
            transcriptDraft: '',
            isRecording: false,
            isPreviewGenerating: false,
          };
        }),
      returnToDraftEditing: () =>
        set((state) => ({
          inputMode: resolveEditableInputMode(state),
          isPreviewGenerating: false,
        })),
      addAIEnhance: (record) =>
        set((state) => {
          const newHistory = state.aiEnhanceHistory.slice(0, state.currentEnhanceIndex + 1);
          newHistory.push(record);
          const newIndex = newHistory.length - 1;
          return {
            aiEnhanceHistory: newHistory,
            currentEnhanceIndex: newIndex,
            canUndoAIEnhance: newIndex >= 0,
            canRedoAIEnhance: newIndex < newHistory.length - 1,
            draft: record.enhancedText,
            inputMode: 'text' as EmotionInputMode,
          };
        }),
      undoAIEnhance: () =>
        set((state) => {
          if (state.currentEnhanceIndex < 0) {
            return {};
          }

          if (state.currentEnhanceIndex === 0) {
            const firstRecord = state.aiEnhanceHistory[0];
            return {
              currentEnhanceIndex: -1,
              canUndoAIEnhance: false,
              canRedoAIEnhance: state.aiEnhanceHistory.length > 0,
              draft: firstRecord?.originalText || state.draft,
              inputMode: 'text' as EmotionInputMode,
            };
          }
          const prevIndex = state.currentEnhanceIndex - 1;
          const prevRecord = state.aiEnhanceHistory[prevIndex];
          return {
            currentEnhanceIndex: prevIndex,
            canUndoAIEnhance: prevIndex >= 0,
            canRedoAIEnhance: prevIndex < state.aiEnhanceHistory.length - 1,
            draft: prevRecord?.enhancedText || state.draft,
            inputMode: 'text' as EmotionInputMode,
          };
        }),
      redoAIEnhance: () =>
        set((state) => {
          if (state.currentEnhanceIndex >= state.aiEnhanceHistory.length - 1) {
            return {};
          }
          const nextIndex = state.currentEnhanceIndex + 1;
          const nextRecord = state.aiEnhanceHistory[nextIndex];
          return {
            currentEnhanceIndex: nextIndex,
            canUndoAIEnhance: nextIndex >= 0,
            canRedoAIEnhance: nextIndex < state.aiEnhanceHistory.length - 1,
            draft: nextRecord?.enhancedText || state.draft,
            inputMode: 'text' as EmotionInputMode,
          };
        }),
      reset: () => set(createInitialEmotionState()),
    }),
    {
      name: 'emotion-storage',
      partialize: (state) => ({
        draft: state.draft,
        selectedTag: state.selectedTag,
        inputMode: state.inputMode,
        rewritePreview: state.rewritePreview,
        trialModeNoticeSeen: state.trialModeNoticeSeen,
        trialModeDialogDismissed: state.trialModeDialogDismissed,
        responseMode: state.responseMode,
        aiEnhanceHistory: state.aiEnhanceHistory,
        currentEnhanceIndex: state.currentEnhanceIndex,
        canUndoAIEnhance: state.canUndoAIEnhance,
        canRedoAIEnhance: state.canRedoAIEnhance,
      }),
    }
  )
);
