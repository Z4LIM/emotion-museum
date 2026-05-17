import type {
  ArchiveRecord,
  DataCenterAggregationOptions,
  DataCenterExportPayload,
  DataCenterMutationResult,
  DataCenterSnapshot,
  DataCenterView,
  EmotionExhibit,
  FarewellRecord,
} from '../../types';
import { exhibitsStorage } from './exhibits';
import { trialLogsStorage } from './trial-logs';

const clampPreview = (value: string) => {
  const normalized = value.trim();
  if (normalized.length <= 80) {
    return normalized;
  }

  return `${normalized.slice(0, 77)}...`;
};

const resolveExhibits = (options?: DataCenterAggregationOptions): EmotionExhibit[] => {
  if (options?.exhibits) {
    return options.exhibits;
  }

  return exhibitsStorage.get();
};

const toArchiveRecord = (exhibit: EmotionExhibit): ArchiveRecord | null => {
  if (exhibit.status !== 'archived' || !exhibit.archivedAt) {
    return null;
  }

  return {
    id: exhibit.id,
    exhibitId: exhibit.id,
    view: 'archive',
    emotionTag: exhibit.emotionTag,
    status: exhibit.status,
    contentPreview: clampPreview(exhibit.content),
    aiResponsePreview: clampPreview(exhibit.aiResponse),
    createdAt: exhibit.createdAt,
    reflectionCount: exhibit.reflections.length,
    archivedAt: exhibit.archivedAt,
  };
};

const toFarewellRecord = (exhibit: EmotionExhibit): FarewellRecord | null => {
  if (exhibit.status !== 'farewelled' || !exhibit.farewelledAt) {
    return null;
  }

  return {
    id: exhibit.id,
    exhibitId: exhibit.id,
    view: 'farewell',
    emotionTag: exhibit.emotionTag,
    status: exhibit.status,
    contentPreview: clampPreview(exhibit.content),
    aiResponsePreview: clampPreview(exhibit.aiResponse),
    createdAt: exhibit.createdAt,
    reflectionCount: exhibit.reflections.length,
    archivedAt: exhibit.archivedAt,
    farewelledAt: exhibit.farewelledAt,
    isReadOnly: true,
  };
};

export const dataCenterStorage = {
  getArchiveRecords: (options?: DataCenterAggregationOptions): ArchiveRecord[] => {
    return resolveExhibits(options)
      .map(toArchiveRecord)
      .filter((record): record is ArchiveRecord => Boolean(record))
      .sort((left, right) => right.archivedAt.localeCompare(left.archivedAt));
  },

  getFarewellRecords: (options?: DataCenterAggregationOptions): FarewellRecord[] => {
    return resolveExhibits(options)
      .map(toFarewellRecord)
      .filter((record): record is FarewellRecord => Boolean(record))
      .sort((left, right) => right.farewelledAt.localeCompare(left.farewelledAt));
  },

  getTrialRecords: () => {
    return trialLogsStorage.get();
  },

  getSnapshot: (options?: DataCenterAggregationOptions): DataCenterSnapshot => {
    const archiveRecords = dataCenterStorage.getArchiveRecords(options);
    const farewellRecords = dataCenterStorage.getFarewellRecords(options);
    const trialRecords = dataCenterStorage.getTrialRecords();

    return {
      archiveRecords,
      farewellRecords,
      trialRecords,
      stats: {
        archiveCount: archiveRecords.length,
        farewellCount: farewellRecords.length,
        trialCount: trialRecords.length,
      },
    };
  },

  getRecordsByView: (view: DataCenterView, options?: DataCenterAggregationOptions) => {
    switch (view) {
      case 'archive':
        return dataCenterStorage.getArchiveRecords(options);
      case 'farewell':
        return dataCenterStorage.getFarewellRecords(options);
      case 'trial':
        return dataCenterStorage.getTrialRecords();
      default:
        return [];
    }
  },

  restoreRecord: (view: Exclude<DataCenterView, 'trial'>, id: string): DataCenterMutationResult => {
    const targetView = view === 'archive'
      ? dataCenterStorage.getArchiveRecords()
      : dataCenterStorage.getFarewellRecords();

    if (!targetView.some((record) => record.id === id)) {
      return { ok: false, reason: 'not-found' };
    }

    const restored = exhibitsStorage.updateStatus(id, 'active');
    if (!restored) {
      return { ok: false, reason: 'not-found' };
    }

    return { ok: true };
  },

  deleteRecord: (view: DataCenterView, id: string): DataCenterMutationResult => {
    if (view === 'trial') {
      return trialLogsStorage.remove(id)
        ? { ok: true }
        : { ok: false, reason: 'not-found' };
    }

    const records = dataCenterStorage.getRecordsByView(view);
    if (!records.some((record) => record.id === id)) {
      return { ok: false, reason: 'not-found' };
    }

    exhibitsStorage.remove(id);
    return { ok: true };
  },

  clearTrialRecords: (): void => {
    trialLogsStorage.clear();
  },

  exportView: <TView extends DataCenterView>(
    view: TView,
    options?: DataCenterAggregationOptions
  ): DataCenterExportPayload<TView> => {
    const records = dataCenterStorage.getRecordsByView(view, options);

    return {
      view,
      exportedAt: new Date().toISOString(),
      total: records.length,
      records,
    } as DataCenterExportPayload<TView>;
  },
};
