const DRAFT_KEY = 'emotion-museum-draft';

interface DraftData {
  content: string;
  tag: string | null;
  timestamp: number;
}

export const draftStorage = {
  get: (): DraftData | null => {
    try {
      const data = localStorage.getItem(DRAFT_KEY);
      if (!data) return null;
      
      const draft = JSON.parse(data) as DraftData;
      const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
      if (draft.timestamp < oneDayAgo) {
        draftStorage.clear();
        return null;
      }
      return draft;
    } catch {
      return null;
    }
  },

  save: (content: string, tag: string | null): void => {
    try {
      const data: DraftData = {
        content,
        tag,
        timestamp: Date.now()
      };
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('保存草稿失败:', error);
    }
  },

  clear: (): void => {
    localStorage.removeItem(DRAFT_KEY);
  }
};
