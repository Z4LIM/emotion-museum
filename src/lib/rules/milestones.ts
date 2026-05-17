export interface Milestone {
  id: string;
  name: string;
  description: string;
  emoji: string;
  condition: (state: { totalRecords: number; currentStreak: number }) => boolean;
}

export const MILESTONES: Milestone[] = [
  {
    id: 'first-step',
    name: '第一步',
    description: '完成了第一条情绪记录',
    emoji: '🚀',
    condition: (s) => s.totalRecords >= 1,
  },
  {
    id: 'speaker',
    name: '倾诉者',
    description: '连续记录 3 天',
    emoji: '💬',
    condition: (s) => s.currentStreak >= 3,
  },
  {
    id: 'recorder',
    name: '记录者',
    description: '累计记录 10 次',
    emoji: '📝',
    condition: (s) => s.totalRecords >= 10,
  },
  {
    id: 'persistent',
    name: '坚持者',
    description: '连续记录 7 天',
    emoji: '🌟',
    condition: (s) => s.currentStreak >= 7,
  },
  {
    id: 'explorer',
    name: '探索者',
    description: '累计记录 30 次',
    emoji: '🎯',
    condition: (s) => s.totalRecords >= 30,
  },
  {
    id: 'curator',
    name: '博物馆长',
    description: '累计记录 100 次',
    emoji: '💎',
    condition: (s) => s.totalRecords >= 100,
  },
];

export function checkMilestones(unlockedIds: string[], state: { totalRecords: number; currentStreak: number }): Milestone[] {
  return MILESTONES.filter(m => !unlockedIds.includes(m.id) && m.condition(state));
}

export function getNextMilestone(unlockedIds: string[]): Milestone | null {
  return MILESTONES.find(m => !unlockedIds.includes(m.id)) ?? null;
}
