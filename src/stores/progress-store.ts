import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { MilestoneRecord } from '../types';
import { progressStorage } from '../lib/storage/progress';
import { MILESTONES, type Milestone } from '../lib/rules/milestones';

interface ProgressStore {
  totalRecords: number;
  currentStreak: number;
  longestStreak: number;
  lastRecordDate: string | null;
  unlockedMilestones: string[];
  justUnlocked: MilestoneRecord | null;

  recordSubmission: () => MilestoneRecord[];
  clearJustUnlocked: () => void;
  getNextMilestone: () => Milestone | null;
  reset: () => void;
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

function updateStreak(currentStreak: number, longestStreak: number, lastRecordDate: string | null): { streak: number; longest: number } {
  const today = getTodayStr();

  if (!lastRecordDate) {
    return { streak: 1, longest: 1 };
  }

  if (lastRecordDate === today) {
    return { streak: currentStreak, longest: longestStreak };
  }

  if (lastRecordDate === getYesterdayStr()) {
    const newStreak = currentStreak + 1;
    return { streak: newStreak, longest: Math.max(newStreak, longestStreak) };
  }

  return { streak: 1, longest: longestStreak };
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      totalRecords: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastRecordDate: null,
      unlockedMilestones: [],
      justUnlocked: null,

      recordSubmission: () => {
        const state = get();
        const today = getTodayStr();

        if (state.lastRecordDate === today) {
          const newTotal = state.totalRecords + 1;
          set({ totalRecords: newTotal });
          progressStorage.set({ ...state, totalRecords: newTotal });
          return [];
        }

        const { streak, longest } = updateStreak(state.currentStreak, state.longestStreak, state.lastRecordDate);
        const newTotal = state.totalRecords + 1;

        const newUnlocked: string[] = [];
        const now = new Date().toISOString();

        for (const m of MILESTONES) {
          if (state.unlockedMilestones.includes(m.id)) continue;
          if (m.condition({ totalRecords: newTotal, currentStreak: streak })) {
            newUnlocked.push(m.id);
          }
        }

        const allUnlocked = [...state.unlockedMilestones, ...newUnlocked];
        const milestoneRecords: MilestoneRecord[] = newUnlocked.map(id => {
          const m = MILESTONES.find((ms: Milestone) => ms.id === id)!;
          return { id: m.id, name: m.name, emoji: m.emoji, unlockedAt: now };
        });

        const justUnlocked = milestoneRecords.length > 0 ? milestoneRecords[0] : null;

        const newState = {
          totalRecords: newTotal,
          currentStreak: streak,
          longestStreak: longest,
          lastRecordDate: today,
          unlockedMilestones: allUnlocked,
          justUnlocked,
        };

        set(newState);
        progressStorage.set(newState);

        return milestoneRecords;
      },

      clearJustUnlocked: () => {
        set({ justUnlocked: null });
      },

      getNextMilestone: () => {
        const state = get();
        for (const m of MILESTONES) {
          if (!state.unlockedMilestones.includes(m.id)) {
            return m;
          }
        }
        return null;
      },

      reset: () => {
        const empty = {
          totalRecords: 0,
          currentStreak: 0,
          longestStreak: 0,
          lastRecordDate: null,
          unlockedMilestones: [],
          justUnlocked: null,
        };
        set(empty);
        progressStorage.set(empty);
      },
    }),
    {
      name: 'emotion-museum-progress',
      partialize: (state) => ({
        totalRecords: state.totalRecords,
        currentStreak: state.currentStreak,
        longestStreak: state.longestStreak,
        lastRecordDate: state.lastRecordDate,
        unlockedMilestones: state.unlockedMilestones,
      }),
    }
  )
);
