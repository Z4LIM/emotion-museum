import type { TrialOperationLog, TrialOperationLogDraft } from '../../types';

const STORAGE_KEY = 'emotion-museum-trial-operation-logs';
const STORAGE_VERSION = 1;
const MAX_LOG_COUNT = 200;

interface TrialLogStoragePayload {
  version: number;
  items: TrialOperationLog[];
}

const createTimestamp = () => new Date().toISOString();

const clampPreview = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const normalized = value.trim();
  if (!normalized) {
    return undefined;
  }

  return normalized.length > 120 ? `${normalized.slice(0, 117)}...` : normalized;
};

const normalizeLog = (log: TrialOperationLog): TrialOperationLog => ({
  ...log,
  source: log.source ?? 'unknown',
  contentPreview: clampPreview(log.contentPreview),
  metadata: log.metadata ?? undefined,
});

const readPayload = (): TrialLogStoragePayload => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        version: STORAGE_VERSION,
        items: [],
      };
    }

    const parsed = JSON.parse(raw) as TrialLogStoragePayload | TrialOperationLog[];
    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.items)
        ? parsed.items
        : [];

    return {
      version: STORAGE_VERSION,
      items: items.map(normalizeLog),
    };
  } catch {
    return {
      version: STORAGE_VERSION,
      items: [],
    };
  }
};

const writePayload = (payload: TrialLogStoragePayload) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
};

export const trialLogsStorage = {
  get: (): TrialOperationLog[] => readPayload().items,

  append: (draft: TrialOperationLogDraft): TrialOperationLog => {
    const payload = readPayload();
    const item: TrialOperationLog = normalizeLog({
      id: `trial-log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type: draft.type,
      summary: draft.summary.trim(),
      createdAt: createTimestamp(),
      source: draft.source ?? 'unknown',
      inputMode: draft.inputMode,
      relatedExhibitId: draft.relatedExhibitId,
      contentPreview: draft.contentPreview,
      metadata: draft.metadata,
    });

    writePayload({
      version: STORAGE_VERSION,
      items: [item, ...payload.items].slice(0, MAX_LOG_COUNT),
    });

    return item;
  },

  remove: (id: string): boolean => {
    const payload = readPayload();
    const nextItems = payload.items.filter((item) => item.id !== id);
    if (nextItems.length === payload.items.length) {
      return false;
    }

    writePayload({
      version: STORAGE_VERSION,
      items: nextItems,
    });

    return true;
  },

  clear: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  },
};
