import type { EmotionExhibit, EmotionInputMode, ExhibitStatus } from './index';

export type DataCenterView = 'archive' | 'farewell' | 'trial';

export interface ManagedExhibitRecordBase {
  id: string;
  exhibitId: string;
  emotionTag: string;
  status: ExhibitStatus;
  contentPreview: string;
  aiResponsePreview: string;
  createdAt: string;
  reflectionCount: number;
}

export interface ArchiveRecord extends ManagedExhibitRecordBase {
  view: 'archive';
  archivedAt: string;
}

export interface FarewellRecord extends ManagedExhibitRecordBase {
  view: 'farewell';
  archivedAt: string | null;
  farewelledAt: string;
  isReadOnly: true;
}

export type TrialOperationType =
  | 'trial-banner-dismissed'
  | 'trial-dialog-confirmed'
  | 'trial-dialog-closed'
  | 'input-mode-changed'
  | 'preview-generated'
  | 'preview-generation-failed'
  | 'preview-adopted'
  | 'preview-skipped'
  | 'ai-enhance'
  | 'result-generated'
  | 'exhibit-saved'
  | 'exhibit-archived'
  | 'exhibit-farewelled'
  | 'exhibit-restored';

export interface TrialOperationLog {
  id: string;
  type: TrialOperationType;
  summary: string;
  createdAt: string;
  source:
    | 'home'
    | 'result'
    | 'museum-detail'
    | 'museum-page'
    | 'system'
    | 'unknown';
  inputMode?: EmotionInputMode;
  relatedExhibitId?: string;
  contentPreview?: string;
  metadata?: Record<string, string | number | boolean | null>;
}

export interface TrialOperationLogDraft {
  type: TrialOperationType;
  summary: string;
  source?: TrialOperationLog['source'];
  inputMode?: EmotionInputMode;
  relatedExhibitId?: string;
  contentPreview?: string;
  metadata?: TrialOperationLog['metadata'];
}

export interface DataCenterStats {
  archiveCount: number;
  farewellCount: number;
  trialCount: number;
}

export interface DataCenterSnapshot {
  archiveRecords: ArchiveRecord[];
  farewellRecords: FarewellRecord[];
  trialRecords: TrialOperationLog[];
  stats: DataCenterStats;
}

export interface DataCenterMutationSuccess {
  ok: true;
}

export interface DataCenterMutationFailure {
  ok: false;
  reason: 'not-found' | 'unsupported-view';
}

export type DataCenterMutationResult =
  | DataCenterMutationSuccess
  | DataCenterMutationFailure;

export interface DataCenterExportPayloadMap {
  archive: {
    view: 'archive';
    exportedAt: string;
    total: number;
    records: ArchiveRecord[];
  };
  farewell: {
    view: 'farewell';
    exportedAt: string;
    total: number;
    records: FarewellRecord[];
  };
  trial: {
    view: 'trial';
    exportedAt: string;
    total: number;
    records: TrialOperationLog[];
  };
}

export type DataCenterExportPayload<TView extends DataCenterView = DataCenterView> =
  DataCenterExportPayloadMap[TView];

export interface DataCenterAggregationOptions {
  exhibits?: EmotionExhibit[];
}
