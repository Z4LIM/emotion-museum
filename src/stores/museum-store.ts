import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EmotionExhibit, ExhibitStatus } from '../types';
import { exhibitsStorage } from '../lib/storage/exhibits';

type AppendReflectionResult =
  | { ok: true }
  | { ok: false; reason: 'empty' | 'not-found' | 'read-only' };

const normalizeExhibit = (exhibit: EmotionExhibit): EmotionExhibit => ({
  ...exhibit,
  reflections: Array.isArray(exhibit.reflections) ? exhibit.reflections : [],
  archivedAt: exhibit.archivedAt ?? null,
  farewelledAt: exhibit.farewelledAt ?? null,
});

interface MuseumStore {
  exhibits: EmotionExhibit[];
  filterTag: string | null;
  hasLoadedExhibits: boolean;
  
  loadExhibits: () => void;
  addExhibit: (exhibit: EmotionExhibit) => void;
  removeExhibit: (id: string) => void;
  updateExhibitStatus: (id: string, status: ExhibitStatus) => void;
  appendReflection: (id: string, content: string) => AppendReflectionResult;
  isExhibitReadOnly: (id: string) => boolean;
  setFilterTag: (tag: string | null) => void;
  getExhibitById: (id: string) => EmotionExhibit | undefined;
}

export const useMuseumStore = create<MuseumStore>()(
  persist(
    (set, get) => ({
      exhibits: [],
      filterTag: null,
      hasLoadedExhibits: false,

      loadExhibits: () => {
        const exhibits = exhibitsStorage.get();
        set({ exhibits, hasLoadedExhibits: true });
      },

      addExhibit: (exhibit) => {
        const normalizedExhibit = normalizeExhibit(exhibit);

        exhibitsStorage.save(normalizedExhibit);
        set((state) => ({
          exhibits: [normalizedExhibit, ...state.exhibits],
          hasLoadedExhibits: true,
        }));
      },

      removeExhibit: (id) => {
        exhibitsStorage.remove(id);
        set((state) => ({
          exhibits: state.exhibits.filter((e) => e.id !== id),
          hasLoadedExhibits: true,
        }));
      },

      updateExhibitStatus: (id, status) => {
        const updatedExhibit = exhibitsStorage.updateStatus(id, status);
        if (!updatedExhibit) {
          return;
        }

        set((state) => ({
          exhibits: state.exhibits.map((e) =>
            e.id === id ? updatedExhibit : e
          ),
          hasLoadedExhibits: true,
        }));
      },

      appendReflection: (id, content) => {
        const trimmedContent = content.trim();
        if (!trimmedContent) {
          return { ok: false, reason: 'empty' };
        }

        const exhibit = get().exhibits.find((item) => item.id === id);
        if (!exhibit) {
          return { ok: false, reason: 'not-found' };
        }

        if (exhibit.farewelledAt) {
          return { ok: false, reason: 'read-only' };
        }

        const result = exhibitsStorage.appendReflection(id, {
          id: `reflection-${Date.now()}`,
          content: trimmedContent,
          createdAt: new Date().toISOString(),
        });

        if (!result.ok) {
          return { ok: false, reason: result.reason };
        }

        set((state) => ({
          exhibits: state.exhibits.map((item) =>
            item.id === id ? result.exhibit : item
          ),
          hasLoadedExhibits: true,
        }));

        return { ok: true };
      },

      isExhibitReadOnly: (id) => {
        const exhibit = get().exhibits.find((item) => item.id === id);
        return Boolean(exhibit?.farewelledAt);
      },

      setFilterTag: (tag) => set({ filterTag: tag }),

      getExhibitById: (id) => {
        return get().exhibits.find((e) => e.id === id);
      },
    }),
    {
      name: 'museum-storage',
      partialize: () => ({}),
    }
  )
);
