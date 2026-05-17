import { useProgressStore } from '../../stores/progress-store';
import { getNextMilestone } from '../../lib/rules/milestones';

function getNextMilestoneProgress(milestone: { id: string }, totalRecords: number, currentStreak: number): number {
  switch (milestone.id) {
    case 'first-step': return Math.max(0, 1 - totalRecords);
    case 'speaker': return Math.max(0, 3 - currentStreak);
    case 'recorder': return Math.max(0, 10 - totalRecords);
    case 'persistent': return Math.max(0, 7 - currentStreak);
    case 'explorer': return Math.max(0, 30 - totalRecords);
    case 'curator': return Math.max(0, 100 - totalRecords);
    default: return 0;
  }
}

export function ProgressStatusBar() {
  const { totalRecords, currentStreak, unlockedMilestones } = useProgressStore();
  const nextMilestone = getNextMilestone(unlockedMilestones);

  if (totalRecords === 0) return null;

  return (
    <div className="progress-bar">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-700">🌟 你已经记录了 <strong>{totalRecords}</strong> 份情绪</span>
        <span className="text-gray-700">🔥 连续 <strong>{currentStreak}</strong> 天</span>
      </div>

      <div className="hidden sm:flex items-center gap-2 mt-2">
        {Array.from({ length: 7 }).map((_, i) => {
          const isFilled = i < currentStreak;
          const isToday = i === currentStreak - 1;
          return (
            <div
              key={i}
              className={`streak-dot ${isFilled ? (isToday ? 'is-today' : 'is-filled') : 'is-empty'}`}
            />
          );
        })}
        <span className="text-xs text-gray-500 ml-1">7天</span>
      </div>

      {nextMilestone && (
        <div className="text-xs text-gray-500 mt-1">
          再记录 {getNextMilestoneProgress(nextMilestone, totalRecords, currentStreak)} 次，解锁「{nextMilestone.emoji} {nextMilestone.name}」
        </div>
      )}
    </div>
  );
}
