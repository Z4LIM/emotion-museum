import { Badge, UserBadge, BadgeEvent, badges } from '../data/badges';
import indexedDBStorage from '../utils/indexedDBStorage';

// 徽章服务类
class BadgeService {
  // 获取用户徽章状态
  async getUserBadges(userId: string): Promise<UserBadge[]> {
    try {
      // 先从IndexedDB获取
      const storedBadges = await indexedDBStorage.getUserBadges(userId);
      if (storedBadges) {
        return storedBadges;
      }
      
      // 初始化用户徽章
      const initialBadges: UserBadge[] = badges.map(badge => ({
        badgeId: badge.id,
        currentLevel: 0,
        progress: 0,
        isUnlocked: false
      }));
      
      // 存储到IndexedDB
      await indexedDBStorage.storeUserBadges(userId, initialBadges);
      return initialBadges;
    } catch (error) {
      console.error('获取用户徽章失败:', error);
      // 降级到localStorage
      const storedBadges = localStorage.getItem(`user_badges_${userId}`);
      if (storedBadges) {
        return JSON.parse(storedBadges);
      }
      
      // 初始化用户徽章
      const initialBadges: UserBadge[] = badges.map(badge => ({
        badgeId: badge.id,
        currentLevel: 0,
        progress: 0,
        isUnlocked: false
      }));
      
      localStorage.setItem(`user_badges_${userId}`, JSON.stringify(initialBadges));
      return initialBadges;
    }
  }

  // 处理徽章事件
  async processBadgeEvent(event: BadgeEvent): Promise<UserBadge[]> {
    const userBadges = await this.getUserBadges(event.userId);
    let updatedBadges = [...userBadges];
    let newlyUnlocked: UserBadge[] = [];

    // 根据事件类型更新徽章进度
    switch (event.type) {
      case 'emotion_record':
        // 更新坚持记录徽章
        updatedBadges = this.updateStreakBadges(updatedBadges, event);
        // 更新情绪深度徽章
        updatedBadges = this.updateDepthBadges(updatedBadges, event);
        break;
      case 'emotion_type':
        // 更新情绪类型徽章
        updatedBadges = this.updateEmotionTypeBadges(updatedBadges, event);
        break;
      case 'reflection':
        // 更新成长反思徽章
        updatedBadges = this.updateGrowthBadges(updatedBadges, event);
        break;
      case 'resonance_sent':
        // 更新社区互动徽章
        updatedBadges = this.updateCommunityBadges(updatedBadges, event);
        break;
      case 'nft_mint':
        // 更新Web3徽章
        updatedBadges = this.updateWeb3Badges(updatedBadges, event);
        break;
    }

    // 检查是否有新解锁的徽章
    for (let i = 0; i < updatedBadges.length; i++) {
      const badge = badges.find(b => b.id === updatedBadges[i].badgeId);
      if (badge) {
        const currentBadge = updatedBadges[i];
        const nextLevel = currentBadge.currentLevel + 1;
        const levelData = badge.levels.find(l => l.level === nextLevel);
        
        if (levelData && currentBadge.progress >= levelData.target && !currentBadge.isUnlocked) {
          updatedBadges[i] = {
            ...currentBadge,
            currentLevel: nextLevel,
            isUnlocked: true,
            unlockedAt: new Date()
          };
          newlyUnlocked.push(updatedBadges[i]);
        }
      }
    }

    // 保存更新后的徽章状态到IndexedDB
    try {
      await indexedDBStorage.storeUserBadges(event.userId, updatedBadges);
    } catch (error) {
      console.error('存储徽章到IndexedDB失败:', error);
      // 降级到localStorage
      localStorage.setItem(`user_badges_${event.userId}`, JSON.stringify(updatedBadges));
    }

    // 触发庆祝动画
    if (newlyUnlocked.length > 0) {
      this.triggerCelebration(newlyUnlocked);
    }

    return updatedBadges;
  }

  // 更新坚持记录徽章
  private updateStreakBadges(badges: UserBadge[], event: BadgeEvent): UserBadge[] {
    return badges.map(badge => {
      if (badge.badgeId === 'streak_7' || badge.badgeId === 'streak_30') {
        // 简单模拟连续记录天数
        const streak = event.data.streak || 1;
        return {
          ...badge,
          progress: streak
        };
      }
      return badge;
    });
  }

  // 更新情绪深度徽章
  private updateDepthBadges(badges: UserBadge[], event: BadgeEvent): UserBadge[] {
    return badges.map(badge => {
      if (badge.badgeId === 'depth_writer') {
        const contentLength = event.data.contentLength || 0;
        if (contentLength > 200) {
          return {
            ...badge,
            progress: badge.progress + 1
          };
        }
      }
      return badge;
    });
  }

  // 更新情绪类型徽章
  private updateEmotionTypeBadges(badges: UserBadge[], event: BadgeEvent): UserBadge[] {
    return badges.map(badge => {
      const emotionType = event.data.emotionType;
      if (
        (emotionType === 'happy' && badge.badgeId === 'happy_collector') ||
        (emotionType === 'sad' && badge.badgeId === 'sad_recorder') ||
        (emotionType === 'angry' && badge.badgeId === 'anger_manager')
      ) {
        return {
          ...badge,
          progress: badge.progress + 1
        };
      }
      return badge;
    });
  }

  // 更新成长反思徽章
  private updateGrowthBadges(badges: UserBadge[], event: BadgeEvent): UserBadge[] {
    return badges.map(badge => {
      if (badge.badgeId === 'reflection_master') {
        return {
          ...badge,
          progress: badge.progress + 1
        };
      }
      return badge;
    });
  }

  // 更新社区互动徽章
  private updateCommunityBadges(badges: UserBadge[], event: BadgeEvent): UserBadge[] {
    return badges.map(badge => {
      if (badge.badgeId === 'warmth_giver') {
        return {
          ...badge,
          progress: badge.progress + 1
        };
      }
      return badge;
    });
  }

  // 更新Web3徽章
  private updateWeb3Badges(badges: UserBadge[], event: BadgeEvent): UserBadge[] {
    return badges.map(badge => {
      if (badge.badgeId === 'nft_minter') {
        return {
          ...badge,
          progress: badge.progress + 1
        };
      }
      return badge;
    });
  }

  // 触发庆祝动画
  private triggerCelebration(unlockedBadges: UserBadge[]): void {
    // 这里可以触发前端的庆祝动画
    console.log('新解锁的徽章:', unlockedBadges);
    // 发送自定义事件，让前端监听并显示庆祝动画
    window.dispatchEvent(new CustomEvent('badge-unlocked', { detail: unlockedBadges }));
  }

  // 获取徽章详情
  getBadgeById(badgeId: string): Badge | undefined {
    return badges.find(badge => badge.id === badgeId);
  }

  // 获取用户徽章进度
  async getUserBadgeProgress(userId: string, badgeId: string): Promise<UserBadge | undefined> {
    const userBadges = await this.getUserBadges(userId);
    return userBadges.find(badge => badge.badgeId === badgeId);
  }

  // 存储用户徽章
  async storeUserBadges(userId: string, badges: UserBadge[]): Promise<void> {
    try {
      // 存储到IndexedDB
      await indexedDBStorage.storeUserBadges(userId, badges);
    } catch (error) {
      console.error('存储徽章到IndexedDB失败:', error);
      // 降级到localStorage
      localStorage.setItem(`user_badges_${userId}`, JSON.stringify(badges));
    }
  }
}

export default new BadgeService();
