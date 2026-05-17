export type ExhibitStatus = 'active' | 'archived' | 'farewelled';

export type AiResponseMode = 'empathy' | 'action' | 'perspective' | 'silent';
export type AiResponseContentMode = Exclude<AiResponseMode, 'silent'>;

export interface ResonanceRecord {
  sampleId: string;
  liked: boolean;
  likedAt?: string;
  favorited: boolean;
  favoritedAt?: string;
}

export interface SavedWarmth {
  id: string;
  sampleId: string;
  content: string;
  emotionTag: string;
  likedCount: number;
  favoritedAt: string;
}

export interface MilestoneRecord {
  id: string;
  name: string;
  emoji: string;
  unlockedAt: string;
}

export interface FrequencySample {
  id: string;
  emotionTag: string;
  text: string;
  personaLabel: string;
  timeHint: string;
}

export interface ExhibitReflection {
  id: string;
  content: string;
  createdAt: string;
}

export interface StarMapNode {
  id: string;
  text: string;
  emotionTag: string;
  size: 'sm' | 'md' | 'lg';
  x: number;
  y: number;
  opacity: number;
  depthLayer?: 1 | 2 | 3;
  driftOffsetX?: number;
  driftOffsetY?: number;
  driftDuration?: number;
  labelOffsetX?: number;
  labelOffsetY?: number;
}

export interface EmotionExhibit {
  id: string;
  content: string;
  emotionTag: string;
  aiResponse: string;
  aiResponseByMode?: Record<AiResponseContentMode, string>;
  resonancePrompt: string;
  starMapSummary: string[];
  frequencySamples: FrequencySample[];
  reflections: ExhibitReflection[];
  status: ExhibitStatus;
  createdAt: string;
  archivedAt: string | null;
  farewelledAt: string | null;
}

export interface EmotionResult {
  aiResponse: string;
  aiResponseByMode: Record<AiResponseContentMode, string>;
  resonancePrompt: string;
  starMapNodes: StarMapNode[];
  frequencySamples: FrequencySample[];
}

export type EmotionInputMode = 'text' | 'voice' | 'mixed' | 'preview';

export interface EmotionSessionState {
  draft: string;
  selectedTag?: EmotionTag;
  result?: EmotionResult;
  inputMode?: EmotionInputMode;
  rewritePreview?: string | null;
  trialModeNoticeSeen?: boolean;
  trialModeDialogDismissed?: boolean;
}

export type EmotionTag = 
  | 'overthinking'
  | 'anxiety'
  | 'read-guess'
  | 'fake-calm'
  | 'midnight-emo'
  | 'lonely'
  | 'self-doubt'
  | 'burnout'
  | 'nostalgia'
  | 'suppressed'
  | 'gratitude'
  | 'hope'
  | 'joy'
  | 'courage'
  | 'serenity';

export const EMOTION_TAGS: Record<EmotionTag, { label: string; emoji: string; description: string }> = {
  'overthinking': {
    label: '犹豫内耗',
    emoji: '💭',
    description: '反复思考，犹豫不决'
  },
  'anxiety': {
    label: '内心焦虑',
    emoji: '😰',
    description: '莫名不安，难以平静'
  },
  'read-guess': {
    label: '已读乱猜',
    emoji: '📱',
    description: '消息已读，却没有回复'
  },
  'fake-calm': {
    label: '故作平静',
    emoji: '🎭',
    description: '表面平静，内心疲惫'
  },
  'midnight-emo': {
    label: '深夜emo',
    emoji: '🌙',
    description: '夜晚来临，情绪波动'
  },
  'lonely': {
    label: '孤独感',
    emoji: '🫂',
    description: '一个人，也不只是一个人'
  },
  'self-doubt': {
    label: '自我怀疑',
    emoji: '🪞',
    description: '总觉得自己不够好'
  },
  'burnout': {
    label: '精神内耗',
    emoji: '🔋',
    description: '电量耗尽，还在硬撑'
  },
  'nostalgia': {
    label: '怀旧感',
    emoji: '📷',
    description: '想起从前，有点想回去'
  },
  'suppressed': {
    label: '压抑隐忍',
    emoji: '🤫',
    description: '咽下去的话，比说出来的多'
  },
  'gratitude': {
    label: '感恩温暖',
    emoji: '🙏',
    description: '对生命中的美好心存感激'
  },
  'hope': {
    label: '心怀希望',
    emoji: '🌅',
    description: '相信未来会更好'
  },
  'joy': {
    label: '由衷喜悦',
    emoji: '✨',
    description: '发自内心的快乐和满足'
  },
  'courage': {
    label: '勇敢前行',
    emoji: '🔥',
    description: '面对困难时选择不退缩'
  },
  'serenity': {
    label: '内心平静',
    emoji: '🍃',
    description: '与自己和解，内心安宁'
  },
};

export type {
  ArchiveRecord,
  DataCenterAggregationOptions,
  DataCenterExportPayload,
  DataCenterExportPayloadMap,
  DataCenterMutationResult,
  DataCenterSnapshot,
  DataCenterStats,
  DataCenterView,
  FarewellRecord,
  ManagedExhibitRecordBase,
  TrialOperationLog,
  TrialOperationLogDraft,
  TrialOperationType,
} from './storage';
