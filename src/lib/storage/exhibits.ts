import type { EmotionExhibit, ExhibitReflection, ExhibitStatus } from '../../types';

const STORAGE_KEY = 'emotion-museum-exhibits';
const createTimestamp = () => new Date().toISOString();

const normalizeExhibit = (exhibit: EmotionExhibit): EmotionExhibit => ({
  ...exhibit,
  reflections: Array.isArray(exhibit.reflections) ? exhibit.reflections : [],
  archivedAt: exhibit.archivedAt ?? null,
  farewelledAt: exhibit.farewelledAt ?? null,
});

const writeExhibits = (exhibits: EmotionExhibit[]): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(exhibits));
};

type ReflectionAppendResult =
  | { ok: true; exhibit: EmotionExhibit }
  | { ok: false; reason: 'not-found' | 'read-only' };

export const exhibitsStorage = {
  get: (): EmotionExhibit[] => {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      const exhibits = data ? (JSON.parse(data) as EmotionExhibit[]) : [];
      return exhibits.map(normalizeExhibit);
    } catch {
      return [];
    }
  },

  save: (exhibit: EmotionExhibit): void => {
    try {
      const exhibits = exhibitsStorage.get();
      const existing = exhibits.findIndex(e => e.id === exhibit.id);
      const normalizedExhibit = normalizeExhibit(exhibit);

      if (existing >= 0) {
        exhibits[existing] = normalizedExhibit;
      } else {
        exhibits.unshift(normalizedExhibit);
      }

      writeExhibits(exhibits);
    } catch (error) {
      console.error('保存展品失败:', error);
    }
  },

  remove: (id: string): void => {
    try {
      const exhibits = exhibitsStorage.get().filter(e => e.id !== id);
      writeExhibits(exhibits);
    } catch (error) {
      console.error('删除展品失败:', error);
    }
  },

  appendReflection: (id: string, reflection: ExhibitReflection): ReflectionAppendResult => {
    try {
      const exhibits = exhibitsStorage.get();
      const existing = exhibits.findIndex((exhibit) => exhibit.id === id);

      if (existing < 0) {
        return { ok: false, reason: 'not-found' };
      }

      const exhibit = exhibits[existing];
      if (exhibit.farewelledAt) {
        return { ok: false, reason: 'read-only' };
      }

      const updatedExhibit = normalizeExhibit({
        ...exhibit,
        reflections: [...exhibit.reflections, reflection],
      });

      exhibits[existing] = updatedExhibit;
      writeExhibits(exhibits);
      return { ok: true, exhibit: updatedExhibit };
    } catch (error) {
      console.error('追加展品反思失败:', error);
      return { ok: false, reason: 'not-found' };
    }
  },

  updateStatus: (id: string, status: ExhibitStatus): EmotionExhibit | null => {
    try {
      const timestamp = createTimestamp();
      let updatedExhibit: EmotionExhibit | null = null;

      const exhibits = exhibitsStorage.get().map((exhibit) => {
        if (exhibit.id !== id) {
          return exhibit;
        }

        updatedExhibit = normalizeExhibit({
          ...exhibit,
          status,
          archivedAt:
            status === 'archived'
              ? timestamp
              : status === 'active'
                ? null
                : exhibit.archivedAt,
          farewelledAt:
            status === 'farewelled'
              ? timestamp
              : status === 'active'
                ? null
                : exhibit.farewelledAt,
        });

        return updatedExhibit;
      });

      if (!updatedExhibit) {
        return null;
      }

      writeExhibits(exhibits);
      return updatedExhibit;
    } catch (error) {
      console.error('更新展品状态失败:', error);
      return null;
    }
  },

  clear: (): void => {
    localStorage.removeItem(STORAGE_KEY);
  }
};
