import { create } from 'zustand';
import type {
  DataCenterExportPayload,
  DataCenterMutationResult,
  DataCenterSnapshot,
  DataCenterView,
} from '../types';
import { dataCenterStorage } from '../lib/storage';

const createEmptySnapshot = (): DataCenterSnapshot => ({
  archiveRecords: [],
  farewellRecords: [],
  trialRecords: [],
  stats: {
    archiveCount: 0,
    farewellCount: 0,
    trialCount: 0,
  },
});

interface DataCenterStore extends DataCenterSnapshot {
  hasLoaded: boolean;
  loadSnapshot: () => void;
  refreshSnapshot: () => void;
  restoreRecord: (
    view: Extract<DataCenterView, 'archive' | 'farewell'>,
    id: string
  ) => DataCenterMutationResult;
  deleteRecord: (view: DataCenterView, id: string) => DataCenterMutationResult;
  clearTrialRecords: () => void;
  exportView: <TView extends DataCenterView>(view: TView) => DataCenterExportPayload<TView>;
}

export const useDataCenterStore = create<DataCenterStore>((set) => ({
  ...createEmptySnapshot(),
  hasLoaded: false,

  loadSnapshot: () => {
    set({
      ...dataCenterStorage.getSnapshot(),
      hasLoaded: true,
    });
  },

  refreshSnapshot: () => {
    set((state) => ({
      ...state,
      ...dataCenterStorage.getSnapshot(),
      hasLoaded: true,
    }));
  },

  restoreRecord: (view, id) => {
    const result = dataCenterStorage.restoreRecord(view, id);
    if (result.ok) {
      set((state) => ({
        ...state,
        ...dataCenterStorage.getSnapshot(),
        hasLoaded: true,
      }));
    }

    return result;
  },

  deleteRecord: (view, id) => {
    const result = dataCenterStorage.deleteRecord(view, id);
    if (result.ok) {
      set((state) => ({
        ...state,
        ...dataCenterStorage.getSnapshot(),
        hasLoaded: true,
      }));
    }

    return result;
  },

  clearTrialRecords: () => {
    dataCenterStorage.clearTrialRecords();
    set((state) => ({
      ...state,
      ...dataCenterStorage.getSnapshot(),
      hasLoaded: true,
    }));
  },

  exportView: (view) => {
    return dataCenterStorage.exportView(view);
  },
}));
