import React, { useEffect } from 'react';
import { useBadgeStore } from '../store/badgeStore';
import { Badge } from '../data/badges';
import Loading from './Loading';

const BadgeWall: React.FC = () => {
  const { 
    userBadges, 
    loading, 
    error, 
    fetchUserBadges,
    getBadgeById
  } = useBadgeStore();

  // 模拟用户ID
  const userId = '1';

  useEffect(() => {
    // 加载用户徽章
    fetchUserBadges(userId);
  }, [fetchUserBadges, userId]);

  if (loading) {
    return <Loading text="加载徽章中..." />;
  }

  if (error) {
    return <div className="text-red-500 p-8">{error}</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-6">我的徽章墙</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {userBadges.map((userBadge) => {
          const badge = getBadgeById(userBadge.badgeId);
          if (!badge) return null;

          const currentLevel = badge.levels.find(l => l.level === userBadge.currentLevel);
          const nextLevel = badge.levels.find(l => l.level === userBadge.currentLevel + 1);

          return (
            <div 
              key={userBadge.badgeId} 
              className={`p-4 rounded-lg border ${userBadge.isUnlocked ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-gray-50'}`}
            >
              <div className="flex items-center mb-3">
                <div className="w-12 h-12 rounded-full flex items-center justify-center mr-4" style={{ backgroundColor: badge.color }}>
                  <span className="text-white font-bold">{badge.icon}</span>
                </div>
                <div>
                  <h3 className="font-semibold">{badge.name}</h3>
                  <p className="text-sm text-gray-600">{badge.description}</p>
                </div>
              </div>
              
              {userBadge.isUnlocked ? (
                <div className="mt-2">
                  <div className="flex justify-between text-sm mb-1">
                    <span>等级: {userBadge.currentLevel}</span>
                    {currentLevel && <span>{currentLevel.title}</span>}
                  </div>
                  {nextLevel && (
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                      <div 
                        className="bg-green-600 h-2.5 rounded-full" 
                        style={{ 
                          width: `${Math.min((userBadge.progress / nextLevel.target) * 100, 100)}%` 
                        }}
                      />
                    </div>
                  )}
                  {nextLevel && (
                    <div className="text-xs text-gray-500 mt-1">
                      进度: {userBadge.progress}/{nextLevel.target}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-2 text-sm text-gray-500">
                  未解锁
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default BadgeWall;
