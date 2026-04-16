import React from 'react';
import { Badge } from '../data/badges';
import badgeService from '../services/badgeService';

interface BadgeDetailProps {
  badge: Badge;
  onClose: () => void;
}

const BadgeDetail: React.FC<BadgeDetailProps> = ({ badge, onClose }) => {
  // 获取用户ID（这里使用模拟ID）
  const userId = '1';
  const userBadge = badgeService.getUserBadgeProgress(userId, badge.id);

  return (
    <div className="badge-detail-overlay">
      <div className="badge-detail">
        <button className="close-btn" onClick={onClose}>
          ×
        </button>
        
        <div className="badge-header">
          <div className="badge-icon">
            {badge.emoji}
          </div>
          <h2>{badge.name}</h2>
          <p>{badge.description}</p>
        </div>

        <div className="badge-levels">
          <h3>等级体系</h3>
          {badge.levels.map(level => {
            const isUnlocked = userBadge?.currentLevel >= level.level;
            const isCurrent = userBadge?.currentLevel === level.level;
            const progress = userBadge?.currentLevel === level.level - 1 
              ? userBadge.progress / level.target * 100 
              : 0;

            return (
              <div key={level.level} className={`level-item ${isUnlocked ? 'unlocked' : ''} ${isCurrent ? 'current' : ''}`}>
                <div className="level-info">
                  <div className="level-icon">
                    {level.icon}
                  </div>
                  <div className="level-details">
                    <h4>{level.name}</h4>
                    <p>{level.condition}</p>
                  </div>
                </div>
                {!isUnlocked && userBadge?.currentLevel === level.level - 1 && (
                  <div className="level-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                    <span>{userBadge.progress}/{level.target}</span>
                  </div>
                )}
                {isUnlocked && (
                  <div className="level-status">
                    ✅ 已解锁
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="badge-tips">
          <h3>如何获取</h3>
          <p>继续使用情绪博物馆，记录你的情绪，参与社区互动，你将解锁更多徽章！</p>
        </div>

        <style jsx>{`
          .badge-detail-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
          }

          .badge-detail {
            background: white;
            border-radius: 16px;
            padding: 30px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            position: relative;
          }

          .close-btn {
            position: absolute;
            top: 15px;
            right: 20px;
            background: none;
            border: none;
            font-size: 24px;
            cursor: pointer;
            color: #666;
          }

          .badge-header {
            text-align: center;
            margin-bottom: 30px;
          }

          .badge-icon {
            font-size: 72px;
            margin-bottom: 20px;
          }

          .badge-header h2 {
            margin: 0 0 10px 0;
            color: #333;
          }

          .badge-header p {
            margin: 0;
            color: #666;
            font-size: 16px;
          }

          .badge-levels {
            margin-bottom: 30px;
          }

          .badge-levels h3 {
            margin: 0 0 20px 0;
            color: #333;
          }

          .level-item {
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 15px;
            margin-bottom: 15px;
          }

          .level-item.unlocked {
            border-color: #6366f1;
            background: linear-gradient(135deg, #f0f4ff 0%, #ffffff 100%);
          }

          .level-item.current {
            border-color: #f59e0b;
            background: linear-gradient(135deg, #fef3c7 0%, #ffffff 100%);
          }

          .level-info {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
          }

          .level-icon {
            font-size: 32px;
            margin-right: 15px;
          }

          .level-details h4 {
            margin: 0 0 5px 0;
            color: #333;
          }

          .level-details p {
            margin: 0;
            color: #666;
            font-size: 14px;
          }

          .level-progress {
            margin-top: 10px;
          }

          .progress-bar {
            width: 100%;
            height: 8px;
            background: #e0e0e0;
            border-radius: 4px;
            overflow: hidden;
            margin-bottom: 5px;
          }

          .progress-fill {
            height: 100%;
            background: #6366f1;
            border-radius: 4px;
            transition: width 0.3s ease;
          }

          .level-progress span {
            font-size: 12px;
            color: #666;
            text-align: right;
            display: block;
          }

          .level-status {
            margin-top: 10px;
            font-weight: bold;
            color: #10b981;
          }

          .badge-tips {
            background: #f9fafb;
            border-radius: 8px;
            padding: 20px;
          }

          .badge-tips h3 {
            margin: 0 0 10px 0;
            color: #333;
          }

          .badge-tips p {
            margin: 0;
            color: #666;
          }
        `}</style>
      </div>
    </div>
  );
};

export default BadgeDetail;
