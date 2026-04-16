import React, { useEffect, useState } from 'react';
import { useBadgeStore } from '../store/badgeStore';
import Loading from './Loading';

const BadgeTest: React.FC = () => {
  const [userId, setUserId] = useState('test-user-123');
  const { userBadges, loading, error, syncStatus, lastSync, fetchUserBadges, syncWithBackend } = useBadgeStore();

  useEffect(() => {
    // 初始化加载用户徽章
    fetchUserBadges(userId);
  }, [userId, fetchUserBadges]);

  const handleSync = async () => {
    await syncWithBackend(userId);
  };

  const getSyncStatusText = () => {
    switch (syncStatus) {
      case 'idle':
        return '未同步';
      case 'syncing':
        return '同步中...';
      case 'synced':
        return '同步成功';
      case 'error':
        return '同步失败';
      default:
        return '未知状态';
    }
  };

  if (loading) {
    return <Loading text="加载中..." />;
  }

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">徽章同步测试</h2>
      
      <div className="mb-4">
        <label className="block mb-2">用户ID:</label>
        <input
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          className="w-full p-2 border rounded"
        />
      </div>

      <div className="mb-4">
        <button
          onClick={() => fetchUserBadges(userId)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          加载徽章
        </button>
        
        <button
          onClick={handleSync}
          className="ml-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
        >
          同步徽章
        </button>
      </div>

      {error && <div className="text-red-500 mb-4">{error}</div>}

      <div className="mb-4">
        <p>同步状态: <span className={`font-medium ${syncStatus === 'synced' ? 'text-green-500' : syncStatus === 'error' ? 'text-red-500' : ''}`}>{getSyncStatusText()}</span></p>
        {lastSync && <p>最后同步时间: {lastSync.toLocaleString()}</p>}
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">用户徽章:</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {userBadges.map((badge) => (
            <div key={badge.badgeId} className="p-3 border rounded">
              <p className="font-medium">{badge.badgeId}</p>
              <p>等级: {badge.currentLevel}</p>
              <p>进度: {badge.progress}</p>
              <p>已解锁: {badge.isUnlocked ? '是' : '否'}</p>
              {badge.unlockedAt && <p>解锁时间: {new Date(badge.unlockedAt).toLocaleString()}</p>}
              <p>版本: {badge.version || 0}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BadgeTest;