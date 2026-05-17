import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ResonanceRecord, SavedWarmth } from '../types';
import { resonanceStorage } from '../lib/storage/resonance';

interface ResonanceStore {
  records: Record<string, ResonanceRecord>;
  savedWarmth: SavedWarmth[];

  likeSample: (sampleId: string, content: string, tag: string, currentCount: number) => void;
  unlikeSample: (sampleId: string) => void;
  favoriteSample: (sampleId: string, content: string, tag: string, count: number) => void;
  unfavoriteSample: (sampleId: string) => void;
  isSampleLiked: (sampleId: string) => boolean;
  isSampleFavorited: (sampleId: string) => boolean;
  getLikeCount: (sampleId: string) => number;
  getSavedWarmthCount: () => number;
}

export const useResonanceStore = create<ResonanceStore>()(
  persist(
    (set, get) => ({
      records: {},
      savedWarmth: [],

      likeSample: (sampleId, _content, _tag, _currentCount) => {
        const now = new Date().toISOString();
        const record: ResonanceRecord = {
          sampleId,
          liked: true,
          likedAt: now,
          favorited: get().records[sampleId]?.favorited ?? false,
          favoritedAt: get().records[sampleId]?.favoritedAt,
        };

        resonanceStorage.updateRecord(sampleId, record);

        set((state) => ({
          records: { ...state.records, [sampleId]: record },
        }));
      },

      unlikeSample: (sampleId) => {
        const existing = get().records[sampleId];
        if (!existing) return;

        const record: ResonanceRecord = { ...existing, liked: false, likedAt: undefined };
        resonanceStorage.updateRecord(sampleId, record);

        set((state) => ({
          records: { ...state.records, [sampleId]: record },
        }));
      },

      favoriteSample: (sampleId, content, tag, count) => {
        const now = new Date().toISOString();
        const warmth: SavedWarmth = {
          id: `warmth-${Date.now()}`,
          sampleId,
          content,
          emotionTag: tag,
          likedCount: count,
          favoritedAt: now,
        };

        resonanceStorage.addWarmth(warmth);

        const existing = get().records[sampleId];
        const record: ResonanceRecord = {
          sampleId,
          liked: existing?.liked ?? false,
          likedAt: existing?.likedAt,
          favorited: true,
          favoritedAt: now,
        };
        resonanceStorage.updateRecord(sampleId, record);

        set((state) => ({
          savedWarmth: [warmth, ...state.savedWarmth],
          records: { ...state.records, [sampleId]: record },
        }));
      },

      unfavoriteSample: (sampleId) => {
        resonanceStorage.removeWarmth(sampleId);

        const existing = get().records[sampleId];
        if (!existing) return;

        const record: ResonanceRecord = { ...existing, favorited: false, favoritedAt: undefined };
        resonanceStorage.updateRecord(sampleId, record);

        set((state) => ({
          savedWarmth: state.savedWarmth.filter(w => w.sampleId !== sampleId),
          records: { ...state.records, [sampleId]: record },
        }));
      },

      isSampleLiked: (sampleId) => {
        return get().records[sampleId]?.liked ?? false;
      },

      isSampleFavorited: (sampleId) => {
        return get().records[sampleId]?.favorited ?? false;
      },

      getLikeCount: (sampleId) => {
        const liked = get().records[sampleId]?.liked ?? false;
        const base = getBaseLikeCount(sampleId);
        return base + (liked ? 1 : 0);
      },

      getSavedWarmthCount: () => {
        return get().savedWarmth.length;
      },
    }),
    {
      name: 'emotion-museum-resonance',
    }
  )
);

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}

function getBaseLikeCount(sampleId: string): number {
  return 50 + (Math.abs(hashCode(sampleId)) % 250);
}
