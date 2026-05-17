import type { ResonanceRecord, SavedWarmth } from '../../types';

const STORAGE_KEY = 'emotion-museum-resonance';

interface ResonanceData {
  records: Record<string, ResonanceRecord>;
  savedWarmth: SavedWarmth[];
}

function createEmptyData(): ResonanceData {
  return { records: {}, savedWarmth: [] };
}

export const resonanceStorage = {
  get(): ResonanceData {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? (JSON.parse(data) as ResonanceData) : createEmptyData();
    } catch {
      return createEmptyData();
    }
  },

  set(data: ResonanceData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('保存共鸣数据失败:', error);
    }
  },

  updateRecord(sampleId: string, record: Partial<ResonanceRecord>): void {
    const data = resonanceStorage.get();
    data.records[sampleId] = { ...data.records[sampleId], ...record };
    resonanceStorage.set(data);
  },

  getRecord(sampleId: string): ResonanceRecord | undefined {
    return resonanceStorage.get().records[sampleId];
  },

  addWarmth(warmth: SavedWarmth): void {
    const data = resonanceStorage.get();
    data.savedWarmth.unshift(warmth);
    resonanceStorage.set(data);
  },

  removeWarmth(sampleId: string): void {
    const data = resonanceStorage.get();
    data.savedWarmth = data.savedWarmth.filter(w => w.sampleId !== sampleId);
    resonanceStorage.set(data);
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
