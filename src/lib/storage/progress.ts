const STORAGE_KEY = 'emotion-museum-progress';

export interface ProgressData {
  totalRecords: number;
  currentStreak: number;
  longestStreak: number;
  lastRecordDate: string | null;
  unlockedMilestones: string[];
}

function createEmptyData(): ProgressData {
  return {
    totalRecords: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastRecordDate: null,
    unlockedMilestones: [],
  };
}

export const progressStorage = {
  get(): ProgressData {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? (JSON.parse(data) as ProgressData) : createEmptyData();
    } catch {
      return createEmptyData();
    }
  },

  set(data: ProgressData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('保存进度数据失败:', error);
    }
  },

  clear(): void {
    localStorage.removeItem(STORAGE_KEY);
  },
};
